import type { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SuccessBody<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ErrorBody {
  success: false;
  message: string;
  errors?: { field: string; message: string }[];
}

/**
 * Every successful response has the same envelope, so the client can rely on
 * one shape everywhere: `{ success, message, data, meta? }`.
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  meta?: PaginationMeta,
): Response<SuccessBody<T>> => {
  const body: SuccessBody<T> = { success: true, message, data };
  if (meta) body.meta = meta;

  return res.status(statusCode).json(body);
};

export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number,
): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
});
