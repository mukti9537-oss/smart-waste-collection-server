import type { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { AreaService } from './area.service';

const getAllAreas = catchAsync(async (req: Request, res: Response) => {
  const result = await AreaService.getAllAreas({
    isActive: req.query.isActive as string | undefined,
    city: req.query.city as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Areas retrieved successfully.',
    data: result,
  });
});

const getSingleArea = catchAsync(async (req: Request, res: Response) => {
  const result = await AreaService.getSingleArea(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Area retrieved successfully.',
    data: result,
  });
});

const createArea = catchAsync(async (req: Request, res: Response) => {
  const result = await AreaService.createArea(req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Area created successfully.',
    data: result,
  });
});

const updateArea = catchAsync(async (req: Request, res: Response) => {
  const result = await AreaService.updateArea((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Area updated successfully.',
    data: result,
  });
});

const deleteArea = catchAsync(async (req: Request, res: Response) => {
  const result = await AreaService.deleteArea(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Area deleted successfully.',
    data: result,
  });
});

export const AreaController = {
  getAllAreas,
  getSingleArea,
  createArea,
  updateArea,
  deleteArea,
};
