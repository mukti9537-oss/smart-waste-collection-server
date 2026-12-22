import { ApiError } from '../../utils/ApiError';
import type { AuthUser } from '../../types';
import { User } from '../user/user.model';
import { Notification } from './notification.model';
import type { CreateNotificationPayload } from './notification.interface';

const getDbUserByAuthId = async (authUser: AuthUser) => {
  const user = await User.findOne({ authUserId: authUser.id });
  if (!user) throw ApiError.notFound('User profile not found. Please sync your account first.');
  return user;
};

const createNotification = async (payload: CreateNotificationPayload) => {
  const user = await User.findById(payload.userId);
  if (!user) throw ApiError.notFound('Target user not found.');

  return Notification.create({
    userId: user._id,
    title: payload.title,
    message: payload.message,
    type: payload.type ?? 'SYSTEM',
  });
};

const getMyNotifications = async (authUser: AuthUser, query: { isRead?: string }) => {
  const user = await getDbUserByAuthId(authUser);
  const filter: Record<string, unknown> = { userId: user._id };
  if (query.isRead === 'true') filter.isRead = true;
  if (query.isRead === 'false') filter.isRead = false;

  return Notification.find(filter).sort({ createdAt: -1 });
};

const getAllNotifications = async (query: { userId?: string; type?: string }) => {
  const filter: Record<string, unknown> = {};
  if (query.userId) filter.userId = query.userId;
  if (query.type) filter.type = query.type;

  return Notification.find(filter).populate('userId', 'name email role').sort({ createdAt: -1 });
};

const markAsRead = async (id: string, authUser: AuthUser) => {
  const user = await getDbUserByAuthId(authUser);
  const notification = await Notification.findById(id);
  if (!notification) throw ApiError.notFound('Notification not found.');

  if (String(notification.userId) !== String(user._id)) {
    throw ApiError.forbidden('You can only update your own notifications.');
  }

  notification.isRead = true;
  await notification.save();
  return notification;
};

const markAllAsRead = async (authUser: AuthUser) => {
  const user = await getDbUserByAuthId(authUser);
  const result = await Notification.updateMany({ userId: user._id, isRead: false }, { $set: { isRead: true } });
  return { modifiedCount: result.modifiedCount };
};

export const NotificationService = {
  createNotification,
  getMyNotifications,
  getAllNotifications,
  markAsRead,
  markAllAsRead,
};
