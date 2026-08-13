import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';

import { ApiError } from '../utils/ApiError';

export interface RequestSchema {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

const toFieldErrors = (error: ZodError, section: string) =>
  error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : section,
    message: issue.message,
  }));

/**
 * Validates and coerces the request against a Zod schema before the controller
 * runs, so controllers only ever see well-formed input.
 *
 * Parsed output lands on `req.validated`. `req.body` is also replaced with its
 * parsed form for convenience; `req.query` and `req.params` are not, because
 * Express 5 exposes them as getters and assigning to them throws.
 */
export const validate = (schema: RequestSchema): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const validated: NonNullable<Request['validated']> = {};
    const fieldErrors: { field: string; message: string }[] = [];

    for (const section of ['body', 'query', 'params'] as const) {
      const sectionSchema = schema[section];
      if (!sectionSchema) continue;

      const result = sectionSchema.safeParse(req[section]);

      if (result.success) {
        validated[section] = result.data;
      } else {
        fieldErrors.push(...toFieldErrors(result.error, section));
      }
    }

    if (fieldErrors.length > 0) {
      return next(ApiError.unprocessable('Validation failed', fieldErrors));
    }

    req.validated = validated;
    if (validated.body !== undefined) {
      req.body = validated.body;
    }

    return next();
  };
};

/** Typed accessor so controllers do not have to cast `req.validated` inline. */
export const validated = <T>(req: Request, section: 'body' | 'query' | 'params'): T =>
  req.validated?.[section] as T;
