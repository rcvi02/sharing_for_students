import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as profileService from '../services/profileService.js';
import { buildPublicFileUrl } from '../integrations/storage/storageService.js';

export const getMe = asyncHandler(async (req, res) => {
  const data = await profileService.getMyProfile(req.user._id);
  return ApiResponse.success(res, { message: 'Profile fetched', data });
});

export const updateMe = asyncHandler(async (req, res) => {
  const data = await profileService.updateMyProfile(req.user._id, req.body);
  return ApiResponse.success(res, { message: 'Profile updated', data });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please select an image file');
  const profile = await profileService.updateProfileImage(
    req.user._id,
    'avatarUrl',
    buildPublicFileUrl(req.file.filename)
  );
  return ApiResponse.success(res, { message: 'Profile photo updated', data: { profile } });
});

export const uploadCover = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please select a cover image');
  const profile = await profileService.updateProfileImage(
    req.user._id,
    'coverUrl',
    buildPublicFileUrl(req.file.filename)
  );
  return ApiResponse.success(res, { message: 'Cover photo updated', data: { profile } });
});

export const getPublic = asyncHandler(async (req, res) => {
  const data = await profileService.getPublicProfile(req.params.userId, req.user?._id);
  return ApiResponse.success(res, { message: 'Student profile fetched', data });
});

export const toggleFollow = asyncHandler(async (req, res) => {
  const data = await profileService.toggleFollowUser(req.user._id, req.params.userId);
  return ApiResponse.success(res, { message: 'Follow status updated', data });
});

export const studyMatch = asyncHandler(async (req, res) => {
  const matches = await profileService.findStudyMatches(req.user._id);
  return ApiResponse.success(res, { message: 'Study matches loaded', data: { matches } });
});
