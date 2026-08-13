export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface PaginationQuery {
  page: number;
  limit: number;
}

export interface DateRangeQuery {
  from?: Date;
  to?: Date;
}
