import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps an async route handler so a rejected promise reaches the centralized
 * error middleware instead of hanging the request.
 *
 * Express 5 forwards rejections automatically, but wrapping keeps the intent
 * explicit at every call site and keeps handlers portable.
 */
export const asyncHandler =
  <T extends Request = Request>(
    handler: (req: T, res: Response, next: NextFunction) => Promise<unknown>,
  ): RequestHandler =>
  (req, res, next) => {
    void handler(req as T, res, next).catch(next);
  };
