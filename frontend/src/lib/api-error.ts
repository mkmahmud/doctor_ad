import { AxiosError } from "axios";

import type { ApiErrorBody, FieldError } from "@/types/api";

/**
 * Every failure that leaves the API client is one of these, so callers never
 * have to know they are dealing with Axios.
 */
export class ApiError extends Error {
  /** HTTP status, or 0 when the request never reached the server. */
  public readonly status: number;
  public readonly errors: FieldError[];
  /** True for timeouts, DNS failures and offline clients. */
  public readonly isNetworkError: boolean;

  constructor(
    message: string,
    status: number,
    errors: FieldError[] = [],
    isNetworkError = false,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;

    Object.setPrototypeOf(this, ApiError.prototype);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  /** 4xx responses are the caller's fault and are not worth retrying. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  get isValidationError(): boolean {
    return this.status === 422 || this.errors.length > 0;
  }

  /** Shaped for `react-hook-form`'s `setError`. */
  toFieldMap(): Record<string, string> {
    return Object.fromEntries(this.errors.map(({ field, message }) => [field, message]));
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";
const NETWORK_MESSAGE = "Cannot reach the server. Check your connection and try again.";

const isApiErrorBody = (data: unknown): data is ApiErrorBody =>
  typeof data === "object" && data !== null && "message" in data;

/**
 * Turns anything thrown by Axios into an `ApiError`, preferring the backend's
 * own `{ success: false, message, errors }` body over Axios' generic text.
 */
export const normalizeApiError = (error: unknown): ApiError => {
  if (isApiError(error)) return error;

  if (error instanceof AxiosError) {
    const { response } = error;

    if (!response) {
      return new ApiError(NETWORK_MESSAGE, 0, [], true);
    }

    const body = response.data;
    const message = isApiErrorBody(body) ? body.message : response.statusText || FALLBACK_MESSAGE;
    const errors = isApiErrorBody(body) ? (body.errors ?? []) : [];

    return new ApiError(message, response.status, errors);
  }

  if (error instanceof Error) {
    return new ApiError(error.message || FALLBACK_MESSAGE, 0);
  }

  return new ApiError(FALLBACK_MESSAGE, 0);
};
