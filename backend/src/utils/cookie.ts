import type { CookieOptions, Response } from 'express';

import { env } from '../config/env';

export const AUTH_COOKIE_NAME = 'dt_token';

/**
 * The JWT lives in an HTTP-only cookie, so it is unreadable from JavaScript
 * and immune to XSS token theft.
 *
 * In production the client (Vercel) and API (Render/Railway) sit on different
 * sites, so the cookie must be SameSite=None — which browsers only accept
 * together with Secure. Locally both run on localhost, where Lax works and
 * Secure would break plain HTTP.
 */
const baseOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
});

export const setAuthCookie = (res: Response, token: string, expiresAt: Date): void => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...baseOptions(),
    expires: expiresAt,
  });
};

/**
 * Cleared with the same attributes it was set with — a mismatch on path or
 * sameSite leaves the original cookie in place.
 */
export const clearAuthCookie = (res: Response): void => {
  res.clearCookie(AUTH_COOKIE_NAME, baseOptions());
};
