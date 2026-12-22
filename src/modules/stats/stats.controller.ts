import type { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { StatsService } from './stats.service';

const getAdminStats = catchAsync(async (_req: Request, res: Response) => {
  const result = await StatsService.getAdminStats();
  sendResponse({
    res,
    statusCode: 200,
    message: 'Admin stats retrieved successfully.',
    data: result,
  });
});

export const StatsController = { getAdminStats };