import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps an async Express handler and forwards rejected promises to next().
 * This keeps controllers/services free of repetitive try/catch blocks.
 */
export const catchAsync = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
