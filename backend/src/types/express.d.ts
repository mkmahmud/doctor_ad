import type { AuthenticatedUser } from './auth';

declare global {
  namespace Express {
    interface Request {
      /** Set by `authenticate`. Present on every protected route. */
      user?: AuthenticatedUser;

      /**
       * Set by the `validate` middleware. Holds the parsed, coerced output of
       * the route's Zod schema.
       *
       * Express 5 exposes `req.query` as a getter, so validated query params
       * cannot be written back onto the request — they are read from here.
       */
      validated?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

export {};
