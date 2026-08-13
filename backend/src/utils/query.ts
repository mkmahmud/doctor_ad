export type SortDirection = 'asc' | 'desc';
export type SortSpec = Record<string, 1 | -1>;

export interface DateRangeFilter {
  $gte?: Date;
  $lte?: Date;
}

const isMidnightUtc = (date: Date): boolean =>
  date.getUTCHours() === 0 &&
  date.getUTCMinutes() === 0 &&
  date.getUTCSeconds() === 0 &&
  date.getUTCMilliseconds() === 0;

/**
 * Builds a `createdAt` range filter, or undefined when neither bound is given.
 */
export const buildDateRange = (from?: Date, to?: Date): DateRangeFilter | undefined => {
  if (!from && !to) return undefined;

  const range: DateRangeFilter = {};
  if (from) range.$gte = from;

  if (to) {
    range.$lte = isMidnightUtc(to)
      ? new Date(to.getTime() + 24 * 60 * 60 * 1000 - 1)
      : to;
  }

  return range;
};

/**
 * `_id` is appended as a tie-breaker. Without it, skip-based pagination over a
 * non-unique sort key can repeat or drop records between pages — records
 * written in the same millisecond (a seed script, a bulk import) have no
 * defined order otherwise.
 */
export const buildSort = (field: string, direction: SortDirection): SortSpec => {
  const dir = direction === 'asc' ? 1 : -1;
  return { [field]: dir, _id: dir };
};

export const buildPagination = (page: number, limit: number) => ({
  skip: (page - 1) * limit,
  limit,
});
