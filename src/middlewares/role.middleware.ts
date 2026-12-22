import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import type { UserRole } from '../types';

/**
 * Role-based access control guard.
 * Must be used after requireAuth so req.user is available.
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized('Authentication is required.'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(ApiError.forbidden('You do not have permission to access this resource.'));
      return;
    }

    next();
  };
};
