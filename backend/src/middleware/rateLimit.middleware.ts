import rateLimit, { type Options } from 'express-rate-limit';

import { env } from '../config/env';
import type { ErrorBody } from '../utils/apiResponse';

/**
 * Rate limit responses go through the same `{ success, message }` envelope as
 * every other error, so the client has one shape to handle. The library's own
 * default is a bare string body, which would break that contract.
 */
const handler: Options['handler'] = (_req, res, _next, options) => {
  const body: ErrorBody = {
    success: false,
    message: 'Too many attempts. Please try again later.',
  };

  res.status(options.statusCode).json(body);
};

const shared = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
} satisfies Partial<Options>;

/**
 * Login is the one unauthenticated write endpoint in the API, which makes it
 * the only credential-stuffing target. Five failures per IP per 15 minutes is
 * far below what a brute-force run needs and far above what a person hitting
 * a forgotten password will trip.
 *
 * `skipSuccessfulRequests` means only failures count, so an admin logging in
 * repeatedly during normal use is never locked out.
 *
 * Limiting is keyed on IP, so it is throttling a network source rather than
 * an account — an attacker cannot lock a known admin out of their own account
 * by deliberately failing against it from elsewhere.
 */
export const loginRateLimiter = rateLimit({
  ...shared,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  // Lifted in development so local testing is not throttled. Production is
  // always limited.
  skip: () => !env.isProduction && process.env.DISABLE_RATE_LIMIT === 'true',
});
