import type { Request } from 'express';

export const USER_ROLES = ['CUSTOMER', 'OPERATOR', 'ADMIN'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface AuthUser {
  id: string;
  email?: string;
  role: UserRole;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export type AsyncRequestHandler = (
  req: Request,
  res: import('express').Response,
  next: import('express').NextFunction,
) => Promise<void>;
