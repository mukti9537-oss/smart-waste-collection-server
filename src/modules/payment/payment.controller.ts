import type { Request, Response } from 'express';
import { ApiError } from '../../utils/ApiError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { PaymentService } from './payment.service';

const createPayment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await PaymentService.createPayment(req.user, req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Payment session created successfully.',
    data: result,
  });
});

const createPaymentSession = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await PaymentService.createPaymentSession(req.user, req.params.requestId as string);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Payment session created successfully.',
    data: result,
  });
});

const verifyPayment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await PaymentService.verifyPayment(req.user, req.params.sessionId as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Payment verified successfully.',
    data: result,
  });
});

const getMyPayments = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await PaymentService.getMyPayments(req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'My payments retrieved successfully.',
    data: result,
  });
});

const getAllPayments = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.getAllPayments({
    status: req.query.status as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Payments retrieved successfully.',
    data: result,
  });
});

const getSinglePayment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized('Authentication is required.');

  const result = await PaymentService.getSinglePayment((req.params.id as string), req.user);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Payment retrieved successfully.',
    data: result,
  });
});

const updatePaymentStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.updatePaymentStatus((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Payment status updated successfully.',
    data: result,
  });
});

export const PaymentController = {
  createPayment,
  createPaymentSession,
  verifyPayment,
  getMyPayments,
  getAllPayments,
  getSinglePayment,
  updatePaymentStatus,
};