import type { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { RecyclingService } from './recycling.service';

const createRecord = catchAsync(async (req: Request, res: Response) => {
  const result = await RecyclingService.createRecord(req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Recycling record created successfully.',
    data: result,
  });
});

const getAllRecords = catchAsync(async (req: Request, res: Response) => {
  const result = await RecyclingService.getAllRecords({
    processingStatus: req.query.processingStatus as string | undefined,
    categoryId: req.query.categoryId as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Recycling records retrieved successfully.',
    data: result,
  });
});

const getSingleRecord = catchAsync(async (req: Request, res: Response) => {
  const result = await RecyclingService.getSingleRecord(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Recycling record retrieved successfully.',
    data: result,
  });
});

const getByRequestId = catchAsync(async (req: Request, res: Response) => {
  const result = await RecyclingService.getByRequestId(req.params.requestId as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Recycling record retrieved successfully.',
    data: result,
  });
});

const updateRecord = catchAsync(async (req: Request, res: Response) => {
  const result = await RecyclingService.updateRecord((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Recycling record updated successfully.',
    data: result,
  });
});

const getSummary = catchAsync(async (_req: Request, res: Response) => {
  const result = await RecyclingService.getSummary();

  sendResponse({
    res,
    statusCode: 200,
    message: 'Recycling summary retrieved successfully.',
    data: result,
  });
});

export const RecyclingController = {
  createRecord,
  getAllRecords,
  getSingleRecord,
  getByRequestId,
  updateRecord,
  getSummary,
};
