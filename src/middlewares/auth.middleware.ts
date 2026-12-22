import type { NextFunction, Request, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import env from '../config/env';
import { ApiError } from '../utils/ApiError';
import { USER_ROLES, type AuthUser, type UserRole } from '../types';

const jwks = createRemoteJWKSet(new URL(env.AUTH_JWKS_URL));

const isUserRole = (value: unknown): value is UserRole => {
  return typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value);
};

const extractBearerToken = (authorizationHeader?: string): string => {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or invalid Authorization header.');
  }

  const token = authorizationHeader.slice('Bearer '.length).trim();

  if (!token) {
    throw ApiError.unauthorized('Missing bearer token.');
  }

  return token;
};

/**
 * Verifies a Better Auth-issued JWT using the configured JWKS endpoint.
 * On success, attaches a normalized auth context to req.user.
 */
export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = extractBearerToken(req.headers.authorization);

    const { payload } = await jwtVerify(token, jwks, {
      issuer: env.AUTH_ISSUER,
      audience: env.AUTH_AUDIENCE,
    });

    const userId = payload.sub;
    const role = payload.role;

    if (!userId) {
      throw ApiError.unauthorized('Token is missing subject (sub) claim.');
    }

    if (!isUserRole(role)) {
      throw ApiError.forbidden('Token contains an invalid or missing role claim.');
    }

    const authUser: AuthUser = {
      id: userId,
      role,
      email: typeof payload.email === 'string' ? payload.email : undefined,
    };

    req.user = authUser;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }

    // JOSE errors (expired/invalid signature/claim mismatch) are treated as unauthorized.
    next(ApiError.unauthorized('Invalid or expired access token.'));
  }
};
