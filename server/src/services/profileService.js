import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Note from '../models/Note.js';
import { ApiError } from '../utils/ApiError.js';

export async function getMyProfile(userId) {
  const [user, profile] = await Promise.all([
    User.findById(userId).select('name email role xp streakCount isVerified createdAt'),
    Profile.findOne({ userId }),
  ]);
  if (!user || !profile) throw new ApiError(404, 'Profile not found');
  return { user, profile };
}

export async function updateMyProfile(userId, payload) {
  const { name, ...profileFields } = payload;
  if (name) {
    await User.findByIdAndUpdate(userId, { name });
  }
  const profile = await Profile.findOneAndUpdate(
    { userId },
    { $set: profileFields },
    { new: true, runValidators: true }
  );
  if (!profile) throw new ApiError(404, 'Profile not found');
  const user = await User.findById(userId).select('name email role xp streakCount isVerified');
  return { user, profile };
}

export async function updateProfileImage(userId, field, fileUrl) {
  if (!['avatarUrl', 'coverUrl'].includes(field)) {
    throw new ApiError(400, 'Invalid image field');
  }
  const profile = await Profile.findOneAndUpdate(
    { userId },
    { $set: { [field]: fileUrl } },
    { new: true }
  );
  if (!profile) throw new ApiError(404, 'Profile not found');
  return profile;
}

export async function getPublicProfile(targetUserId, viewerId = null) {
  const [user, profile, uploadedNotes] = await Promise.all([
    User.findById(targetUserId).select('name role xp streakCount createdAt'),
    Profile.findOne({ userId: targetUserId }),
    Note.find({ authorId: targetUserId, visibility: 'public', moderationStatus: 'approved' })
      .sort({ createdAt: -1 })
      .limit(12),
  ]);

  if (!user || !profile) {
    throw new ApiError(404, 'Student profile not found');
  }

  const isFollowing = viewerId
    ? profile.followers.some((f) => f.toString() === viewerId.toString())
    : false;

  return { user, profile, uploadedNotes, isFollowing };
}

export async function toggleFollowUser(viewerId, targetUserId) {
  if (viewerId.toString() === targetUserId.toString()) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const [viewerProfile, targetProfile] = await Promise.all([
    Profile.findOne({ userId: viewerId }),
    Profile.findOne({ userId: targetUserId }),
  ]);

  if (!viewerProfile || !targetProfile) {
    throw new ApiError(404, 'Profile not found');
  }

  const alreadyFollowing = targetProfile.followers.some(
    (id) => id.toString() === viewerId.toString()
  );

  if (alreadyFollowing) {
    targetProfile.followers = targetProfile.followers.filter(
      (id) => id.toString() !== viewerId.toString()
    );
    viewerProfile.following = viewerProfile.following.filter(
      (id) => id.toString() !== targetUserId.toString()
    );
  } else {
    targetProfile.followers.push(viewerId);
    viewerProfile.following.push(targetUserId);
  }

  targetProfile.followersCount = targetProfile.followers.length;
  viewerProfile.followingCount = viewerProfile.following.length;

  await Promise.all([targetProfile.save(), viewerProfile.save()]);

  return {
    following: !alreadyFollowing,
    followersCount: targetProfile.followersCount,
  };
}

export async function findStudyMatches(userId) {
  const myProfile = await Profile.findOne({ userId });
  if (!myProfile) return [];

  const filter = { userId: { $ne: userId } };
  const orConditions = [];
  if (myProfile.branch) orConditions.push({ branch: myProfile.branch });
  if (myProfile.semester) orConditions.push({ semester: myProfile.semester });
  if (myProfile.interests?.length) orConditions.push({ interests: { $in: myProfile.interests } });
  if (orConditions.length) filter.$or = orConditions;

  return Profile.find(filter)
    .populate('userId', 'name xp streakCount role')
    .limit(12)
    .sort({ followersCount: -1 });
}
