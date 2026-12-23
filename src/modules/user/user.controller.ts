import type { Request, Response } from 'express';
import { ApiError } from '../../utils/ApiError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { UserService } from './user.service';

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.getAllUsers({
    role: req.query.role as string | undefined,
    isActive: req.query.isActive as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Users retrieved successfully.',
    data: result,
  });
});

const getSingleUser = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.getSingleUser(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'User retrieved successfully.',
    data: result,
  });
});

const getMe = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await UserService.getMe(req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Profile retrieved successfully.',
    data: result,
  });
});

const syncUser = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await UserService.syncUser(req.user, req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'User profile synced successfully.',
    data: result,
  });
});

const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await UserService.updateMyProfile(req.user, req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Profile updated successfully.',
    data: result,
  });
});

const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.updateUserRole((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'User role updated successfully.',
    data: result,
  });
});

const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.updateUserStatus((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'User status updated successfully.',
    data: result,
  });
});
const updateUser = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.updateUser(req.params.id as string, req.body);
  sendResponse({
    res,
    statusCode: 200,
    message: 'Operator updated successfully.',
    data: result,
  });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.deleteUser(req.params.id as string);
  sendResponse({
    res,
    statusCode: 200,
    message: result.message,
    data: null,
  });
});

export const UserController = {
  getAllUsers,
  getSingleUser,
  getMe,
  syncUser,
  updateMyProfile,
  updateUserRole,
  updateUserStatus,
  updateUser,
  deleteUser,
};