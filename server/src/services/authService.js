import crypto from 'crypto';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import RefreshToken from '../models/RefreshToken.js';
import { ApiError } from '../utils/ApiError.js';
import {
  generateRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokenUtils.js';
import { sendEmail } from '../integrations/email/emailService.js';
import { ensureDemoSandbox } from '../utils/seedDatabase.js';
import env from '../config/env.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    xp: user.xp,
    streakCount: user.streakCount,
    notificationPreferences: user.notificationPreferences,
    createdAt: user.createdAt,
  };
}

async function issueSessionTokens(user, familyId = crypto.randomUUID()) {
  const payload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken({ ...payload, familyId, jti: crypto.randomUUID() });

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    familyId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { accessToken, refreshToken };
}

export async function registerUser({ name, email, password, university, branch, semester }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await User.hashPassword(password);
  const rawVerificationToken = generateRandomToken(24);

  const user = await User.create({
    name,
    email,
    passwordHash,
    verificationTokenHash: hashToken(rawVerificationToken),
    verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const profile = await Profile.create({
    userId: user._id,
    university: university || '',
    branch: branch || '',
    semester: semester || '',
  });

  await sendEmail({
    to: user.email,
    subject: 'Verify your StudySphere email',
    html: `<p>Welcome to StudySphere, ${user.name}! Verify your account using token: <code>${rawVerificationToken}</code></p>`,
  });

  const tokens = await issueSessionTokens(user);
  return {
    user: sanitizeUser(user),
    profile,
    ...tokens,
    verificationTokenDev: env.nodeEnv !== 'production' ? rawVerificationToken : undefined,
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been suspended');
  }

  const profile = await Profile.findOne({ userId: user._id });
  const tokens = await issueSessionTokens(user);
  return { user: sanitizeUser(user), profile, ...tokens };
}

export async function rotateRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await RefreshToken.findOne({ tokenHash });

  if (!stored) {
    throw new ApiError(401, 'Refresh session not recognized');
  }

  // Reuse detection: if already revoked, revoke entire token family
  if (stored.revokedAt) {
    await RefreshToken.updateMany({ familyId: stored.familyId }, { revokedAt: new Date() });
    throw new ApiError(401, 'Refresh token reuse detected; please sign in again');
  }

  stored.revokedAt = new Date();
  await stored.save();

  const user = await User.findById(decoded.sub);
  if (!user || user.isBlocked) {
    throw new ApiError(401, 'Account unavailable');
  }

  const tokens = await issueSessionTokens(user, stored.familyId);
  return { user: sanitizeUser(user), ...tokens };
}

export async function logoutUser(rawRefreshToken) {
  if (!rawRefreshToken) return;
  await RefreshToken.updateOne(
    { tokenHash: hashToken(rawRefreshToken) },
    { revokedAt: new Date() }
  );
}

export async function verifyEmailToken(rawToken) {
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    verificationTokenHash: tokenHash,
    verificationTokenExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, 'Verification token is invalid or expired');
  }

  user.isVerified = true;
  user.verificationTokenHash = undefined;
  user.verificationTokenExpiresAt = undefined;
  await user.save();

  return sanitizeUser(user);
}

export async function resendVerificationEmail(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.isVerified) return { alreadyVerified: true };

  const rawVerificationToken = generateRandomToken(24);
  user.verificationTokenHash = hashToken(rawVerificationToken);
  user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Verify your StudySphere email',
    html: `<p>Verify your StudySphere account using token: <code>${rawVerificationToken}</code></p>`,
  });

  return {
    sent: true,
    verificationTokenDev: env.nodeEnv !== 'production' ? rawVerificationToken : undefined,
  };
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email });
  if (!user) {
    // Do not leak email existence
    return { sent: true };
  }

  const rawToken = generateRandomToken(24);
  user.resetPasswordTokenHash = hashToken(rawToken);
  user.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'StudySphere Password Reset',
    html: `<p>Reset your password using token: <code>${rawToken}</code></p>`,
  });

  return {
    sent: true,
    resetTokenDev: env.nodeEnv !== 'production' ? rawToken : undefined,
  };
}

export async function resetUserPassword({ token, password }) {
  const user = await User.findOne({
    resetPasswordTokenHash: hashToken(token),
    resetPasswordExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or expired');
  }

  user.passwordHash = await User.hashPassword(password);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  await RefreshToken.updateMany({ userId: user._id }, { revokedAt: new Date() });
  return { reset: true };
}

export async function getCurrentUserWithProfile(userId) {
  const [user, profile] = await Promise.all([
    User.findById(userId),
    Profile.findOne({ userId }),
  ]);
  if (!user) throw new ApiError(404, 'User not found');
  return { user: sanitizeUser(user), profile };
}

export async function googleSignIn(idToken) {
  if (!env.googleClientId) {
    throw new ApiError(501, 'Google OAuth is not configured on this server (missing GOOGLE_CLIENT_ID)');
  }

  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  if (!res.ok) {
    throw new ApiError(401, 'Invalid Google ID token');
  }
  const payload = await res.json();
  if (payload.aud !== env.googleClientId) {
    throw new ApiError(401, 'Google token audience mismatch');
  }

  let user = await User.findOne({ email: payload.email.toLowerCase() });
  if (!user) {
    user = await User.create({
      name: payload.name || payload.email.split('@')[0],
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      isVerified: payload.email_verified === 'true' || payload.email_verified === true,
    });
    await Profile.create({ userId: user._id, avatarUrl: payload.picture || '' });
  }

  const profile = await Profile.findOne({ userId: user._id });
  const tokens = await issueSessionTokens(user);
  return { user: sanitizeUser(user), profile, ...tokens };
}

export async function demoLogin(role = 'student') {
  const { demoStudent, admin } = await ensureDemoSandbox();
  const targetUser = role === 'admin' ? admin : demoStudent;
  const profile = await Profile.findOne({ userId: targetUser._id });
  const tokens = await issueSessionTokens(targetUser);
  return { user: sanitizeUser(targetUser), profile, ...tokens };
}
