import Notification from '../models/Notification.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { emitToUser } from '../sockets/index.js';

export async function createNotification({ userId, type = 'system', title, message, link = '', metadata = {} }) {
  const notification = await Notification.create({ userId, type, title, message, link, metadata });
  emitToUser(userId, 'notification:new', notification);
  return notification;
}

export async function listNotifications(userId, query) {
  const { page, limit, skip } = getPaginationParams(query);
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ userId }),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  return {
    items,
    unreadCount,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function markAllRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  return { updated: true };
}

export async function markOneRead(userId, notificationId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
}
