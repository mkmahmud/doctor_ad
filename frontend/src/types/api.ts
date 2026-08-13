/**
 * The response envelope the backend uses on every route.
 * Mirrors `backend/src/utils/apiResponse.ts` — keep the two in sync.
 */

export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessBody<T> {
  success: true;
  message: string;
  data: T;
  /** Present only on list endpoints. */
  meta?: PaginationMeta;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  /** Per-field validation failures, present on 4xx validation errors. */
  errors?: FieldError[];
}

/** A list payload paired with its pagination meta, as returned by `http.getList`. */
export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Query params every paginated list endpoint accepts. */
export interface PaginationParams {
  page?: number;
  limit?: number;
}
