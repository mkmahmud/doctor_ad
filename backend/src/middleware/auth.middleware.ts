import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { User } from '../models/user.model';
import { ApiError } from '../utils/ApiError';
import { AUTH_COOKIE_NAME } from '../utils/cookie';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyToken } from '../utils/jwt';
import type { UserRole } from '../types/auth';

/**
 * Verifies the JWT from the HTTP-only cookie and attaches the current user to
 * the request.
 *
 * The user is re-read from the database on every request rather than trusted
 * from the token claims, so a deleted or demoted account loses access
 * immediately instead of at token expiry.
 */
export const authenticate: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

    if (!token) {
      throw ApiError.unauthorized('Authentication required');
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).lean();

    if (!user) {
      throw ApiError.unauthorized('Account no longer exists');
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  },
);

/**
 * Role gate. Runs after `authenticate` — a missing `req.user` here means the
 * route was wired without it, which is a programming error, not a 401.
 */
export const authorize =
  (...allowedRoles: UserRole[]): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('Admin access required'));
    }

    return next();
  };

export const requireAdmin = authorize('admin');
