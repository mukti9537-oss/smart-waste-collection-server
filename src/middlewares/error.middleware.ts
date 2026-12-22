import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import env from '../config/env';
import { ApiError } from '../utils/ApiError';

interface ErrorResponseBody {
  success: false;
  message: string;
  details?: unknown;
  stack?: string;
}

const normalizeError = (err: unknown): ApiError => {
  if (err instanceof ApiError) {
    return err;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return ApiError.badRequest('Validation failed.', err.errors);
  }

  if (err instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }

  if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: unknown }).code === 11000) {
    return ApiError.conflict('A record with the same unique value already exists.');
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return ApiError.badRequest('Malformed JSON request body.');
  }

  if (err instanceof Error) {
    const statusCode =
      typeof (err as Error & { statusCode?: unknown }).statusCode === 'number'
        ? (err as Error & { statusCode: number }).statusCode
        : 500;

    const message = statusCode >= 500 && env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

    return new ApiError(statusCode, message, undefined, statusCode < 500);
  }

  return ApiError.internal();
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const normalized = normalizeError(err);

  if (env.NODE_ENV !== 'test' && normalized.statusCode >= 500) {
    console.error('[error]', err);
  }

  const body: ErrorResponseBody = {
    success: false,
    message: normalized.message,
  };

  if (normalized.details !== undefined && env.NODE_ENV !== 'production') {
    body.details = normalized.details;
  }

  if (env.NODE_ENV === 'development' && normalized.stack) {
    body.stack = normalized.stack;
  }

  res.status(normalized.statusCode).json(body);
};
