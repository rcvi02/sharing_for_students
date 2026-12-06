import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as groupService from '../services/groupService.js';

export const list = asyncHandler(async (req, res) => {
  const groups = await groupService.listGroups(req.query);
  return ApiResponse.success(res, { message: 'Study communities loaded', data: { groups } });
});

export const create = asyncHandler(async (req, res) => {
  const group = await groupService.createGroup(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Study community created', data: { group } });
});

export const detail = asyncHandler(async (req, res) => {
  const data = await groupService.getGroupDetail(req.params.id, req.user?._id);
  return ApiResponse.success(res, { message: 'Community details loaded', data });
});

export const toggleJoin = asyncHandler(async (req, res) => {
  const data = await groupService.toggleJoinGroup(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Membership updated', data });
});

export const addAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await groupService.addGroupAnnouncement(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Announcement posted', data: { announcement } });
});

export const addEvent = asyncHandler(async (req, res) => {
  const event = await groupService.addGroupEvent(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Event scheduled', data: { event } });
});
