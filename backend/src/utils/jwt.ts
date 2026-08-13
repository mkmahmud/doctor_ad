import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';
import { ApiError } from './ApiError';
import type { UserRole } from '../types/auth';

export interface JwtPayload {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface IssuedToken {
  token: string;
  /** Absolute expiry, taken from the token itself so the cookie cannot outlive it. */
  expiresAt: Date;
}

export const signToken = (userId: string, role: UserRole): IssuedToken => {
  const token = jwt.sign({ sub: userId, role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn as SignOptions['expiresIn'],
  });

  const decoded = jwt.decode(token) as { exp?: number } | null;

  if (!decoded?.exp) {
    // Only reachable if JWT_EXPIRES_IN is malformed enough to produce no exp.
    throw new Error('Failed to issue token: no expiry claim present');
  }

  return { token, expiresAt: new Date(decoded.exp * 1000) };
};

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, env.jwt.secret) as JwtPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw ApiError.unauthorized('Session expired, please log in again');
    }
    throw ApiError.unauthorized('Invalid authentication token');
  }
};
