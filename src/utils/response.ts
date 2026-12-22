import type { Response } from 'express';
import type { ApiResponse } from '../types';

interface SendResponseOptions<T> {
  res: Response;
  statusCode?: number;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export const sendResponse = <T>({
  res,
  statusCode = 200,
  message,
  data,
  meta,
}: SendResponseOptions<T>): Response<ApiResponse<T>> => {
  const payload: ApiResponse<T> = {
    success: statusCode < 400,
    message,
  };

  if (data !== undefined) {
    payload.data = data;
  }

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};
