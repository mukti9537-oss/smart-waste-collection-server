import type { Request, Response } from 'express';
import { ApiError } from '../../utils/ApiError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { RequestService } from './request.service';

const createRequest = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.createRequest(req.user, req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Pickup request created successfully.',
    data: result,
  });
});

const getAllRequests = catchAsync(async (req: Request, res: Response) => {
  const result = await RequestService.getAllRequests({
    status: req.query.status as string | undefined,
    paymentStatus: req.query.paymentStatus as string | undefined,
    customerId: req.query.customerId as string | undefined,
    assignedOperatorId: req.query.assignedOperatorId as string | undefined,
    areaId: req.query.areaId as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Requests retrieved successfully.',
    data: result,
  });
});

const getMyRequests = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.getMyRequests(req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'My requests retrieved successfully.',
    data: result,
  });
});

const getAssignedRequests = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.getAssignedRequests(req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Assigned requests retrieved successfully.',
    data: result,
  });
});

const getSingleRequest = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.getSingleRequest((req.params.id as string), req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Request retrieved successfully.',
    data: result,
  });
});

const assignRequest = catchAsync(async (req: Request, res: Response) => {
  const result = await RequestService.assignRequest((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Request assigned successfully.',
    data: result,
  });
});

const updateRequestStatus = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.updateRequestStatus((req.params.id as string), req.user, req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Request status updated successfully.',
    data: result,
  });
});

const cancelMyRequest = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await RequestService.cancelMyRequest((req.params.id as string), req.user, req.body?.reason);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Request cancelled successfully.',
    data: result,
  });
});

export const RequestController = {
  createRequest,
  getAllRequests,
  getMyRequests,
  getAssignedRequests,
  getSingleRequest,
  assignRequest,
  updateRequestStatus,
  cancelMyRequest,
};
