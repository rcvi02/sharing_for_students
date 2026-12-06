import env from '../config/env.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/authService.js';

function setRefreshCookie(res, refreshToken) {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  setRefreshCookie(res, result.refreshToken);
  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  setRefreshCookie(res, result.refreshToken);
  return ApiResponse.success(res, {
    message: 'Signed in successfully',
    data: result,
  });
});

export const demoLogin = asyncHandler(async (req, res) => {
  const role = req.body?.role === 'admin' ? 'admin' : 'student';
  const result = await authService.demoLogin(role);
  setRefreshCookie(res, result.refreshToken);
  return ApiResponse.success(res, {
    message: `Signed into pre-filled ${role} testing sandbox`,
    data: result,
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.rotateRefreshToken(rawToken);
  setRefreshCookie(res, result.refreshToken);
  return ApiResponse.success(res, {
    message: 'Session refreshed',
    data: result,
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
  await authService.logoutUser(rawToken);
  res.clearCookie('refreshToken');
  return ApiResponse.success(res, { message: 'Signed out successfully' });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmailToken(req.body.token);
  return ApiResponse.success(res, { message: 'Email verified successfully', data: { user } });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const result = await authService.resendVerificationEmail(req.user._id);
  return ApiResponse.success(res, { message: 'Verification email sent', data: result });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  return ApiResponse.success(res, {
    message: 'If that email exists, password reset instructions have been sent',
    data: result,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetUserPassword(req.body);
  return ApiResponse.success(res, { message: 'Password updated successfully' });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const result = await authService.googleSignIn(req.body.idToken);
  setRefreshCookie(res, result.refreshToken);
  return ApiResponse.success(res, { message: 'Google sign-in successful', data: result });
});

export const me = asyncHandler(async (req, res) => {
  const data = await authService.getCurrentUserWithProfile(req.user._id);
  return ApiResponse.success(res, { message: 'Profile loaded', data });
});
