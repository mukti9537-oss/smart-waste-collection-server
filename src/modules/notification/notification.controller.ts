import type { Request, Response } from 'express';
import { ApiError } from '../../utils/ApiError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { NotificationService } from './notification.service';

const createNotification = catchAsync(async (req: Request, res: Response) => {
  const result = await NotificationService.createNotification(req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Notification created successfully.',
    data: result,
  });
});

const getMyNotifications = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await NotificationService.getMyNotifications(req.user, {
    isRead: req.query.isRead as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Notifications retrieved successfully.',
    data: result,
  });
});

const getAllNotifications = catchAsync(async (req: Request, res: Response) => {
  const result = await NotificationService.getAllNotifications({
    userId: req.query.userId as string | undefined,
    type: req.query.type as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Notifications retrieved successfully.',
    data: result,
  });
});

const markAsRead = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await NotificationService.markAsRead((req.params.id as string), req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Notification marked as read.',
    data: result,
  });
});

const markAllAsRead = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await NotificationService.markAllAsRead(req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'All notifications marked as read.',
    data: result,
  });
});

export const NotificationController = {
  createNotification,
  getMyNotifications,
  getAllNotifications,
  markAsRead,
  markAllAsRead,
};
