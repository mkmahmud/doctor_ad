import type { NextFunction, Request, Response } from 'express';
import { Error as MongooseError, mongo } from 'mongoose';
import { ZodError } from 'zod';

import { env } from '../config/env';
import { ApiError, type FieldError } from '../utils/ApiError';
import type { ErrorBody } from '../utils/apiResponse';

interface NormalizedError {
  statusCode: number;
  message: string;
  errors: FieldError[];
  /** Unexpected errors are logged with a stack; expected ones are not. */
  isUnexpected: boolean;
}

const normalize = (error: unknown): NormalizedError => {
  if (error instanceof ApiError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      errors: error.errors,
      isUnexpected: false,
    };
  }

  // Schema validation that slipped past request validation.
  if (error instanceof MongooseError.ValidationError) {
    return {
      statusCode: 422,
      message: 'Validation failed',
      errors: Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      })),
      isUnexpected: false,
    };
  }

  // Malformed ObjectId in a route param or filter.
  if (error instanceof MongooseError.CastError) {
    return {
      statusCode: 400,
      message: `Invalid value for '${error.path}'`,
      errors: [{ field: error.path, message: `'${String(error.value)}' is not a valid ${error.kind}` }],
      isUnexpected: false,
    };
  }

  // Unique index violation — e.g. a duplicate doctor email.
  if (error instanceof mongo.MongoServerError && error.code === 11000) {
    const field = Object.keys((error.keyPattern ?? {}) as Record<string, unknown>)[0] ?? 'field';
    return {
      statusCode: 409,
      message: `A record with this ${field} already exists`,
      errors: [{ field, message: 'Must be unique' }],
      isUnexpected: false,
    };
  }

  // Validation errors raised outside the validate middleware.
  if (error instanceof ZodError) {
    return {
      statusCode: 422,
      message: 'Validation failed',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
      isUnexpected: false,
    };
  }

  // Malformed JSON body — express.json() raises a SyntaxError with `body` set.
  if (error instanceof SyntaxError && 'body' in error) {
    return {
      statusCode: 400,
      message: 'Malformed JSON in request body',
      errors: [],
      isUnexpected: false,
    };
  }

  return {
    statusCode: 500,
    message: 'Internal server error',
    errors: [],
    isUnexpected: true,
  };
};

/**
 * The single place any error becomes a response. Unexpected errors never leak
 * their message or stack to the client — those go to the server log only.
 */
export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const { statusCode, message, errors, isUnexpected } = normalize(error);

  if (isUnexpected) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, error);
  }

  const body: ErrorBody = { success: false, message };
  if (errors.length > 0) body.errors = errors;

  // Stack is attached for local debugging only.
  if (!env.isProduction && error instanceof Error && error.stack) {
    (body as ErrorBody & { stack?: string }).stack = error.stack;
  }

  res.status(statusCode).json(body);
};
