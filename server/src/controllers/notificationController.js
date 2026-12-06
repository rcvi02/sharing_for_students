import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as notificationService from '../services/notificationService.js';

export const list = asyncHandler(async (req, res) => {
  const { items, unreadCount, pagination } = await notificationService.listNotifications(
    req.user._id,
    req.query
  );
  return ApiResponse.success(res, {
    message: 'Notifications loaded',
    data: { notifications: items, unreadCount },
    pagination,
  });
});

export const readAll = asyncHandler(async (req, res) => {
  const data = await notificationService.markAllRead(req.user._id);
  return ApiResponse.success(res, { message: 'All notifications marked read', data });
});

export const readOne = asyncHandler(async (req, res) => {
  const notification = await notificationService.markOneRead(req.user._id, req.params.id);
  return ApiResponse.success(res, { message: 'Notification marked read', data: { notification } });
});
