import type { Request, Response } from 'express';

import * as authService from '../services/auth.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { clearAuthCookie, setAuthCookie } from '../utils/cookie';
import { sendSuccess } from '../utils/apiResponse';
import { validated } from '../middleware/validate.middleware';
import type { LoginInput } from '../validators/auth.validator';

/** POST /api/auth/login */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const credentials = validated<LoginInput>(req, 'body');

  const { user, token } = await authService.login(credentials);

  setAuthCookie(res, token.token, token.expiresAt);


  return sendSuccess(res, { user }, 'Logged in successfully');
});

/** GET /api/auth/me */
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  return sendSuccess(res, { user: authService.getCurrentUser(req.user) }, 'Current user');
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req: Request, res: Response) => {
  clearAuthCookie(res);
  return sendSuccess(res, null, 'Logged out successfully');
});
