export interface FieldError {
  field: string;
  message: string;
}

/**
 * Any error the API raises deliberately. Anything thrown that is *not* an
 * ApiError is treated by the error handler as an unexpected 500 and its
 * message is not leaked to the client.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: FieldError[];
  public readonly isOperational = true;

  constructor(statusCode: number, message: string, errors: FieldError[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;

    Object.setPrototypeOf(this, ApiError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Bad request', errors: FieldError[] = []): ApiError {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Authentication required'): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message = 'You do not have permission to perform this action'): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message = 'Resource not found'): ApiError {
    return new ApiError(404, message);
  }

  static conflict(message = 'Resource already exists', errors: FieldError[] = []): ApiError {
    return new ApiError(409, message, errors);
  }

  static unprocessable(message = 'Validation failed', errors: FieldError[] = []): ApiError {
    return new ApiError(422, message, errors);
  }

  static notImplemented(message = 'Not implemented'): ApiError {
    return new ApiError(501, message);
  }
}
