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

/** Everything RegExp treats as syntax, so a typed "(" cannot break the query. */
const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A type-ahead `?search=` filter: case-insensitive, matching anywhere in any
 * of the given fields, so "ali" finds "Dr. Alice Nowak" on the third keystroke.
 *
 * This deliberately replaces MongoDB's `$text` operator. A text index tokenises
 * into whole words, so it only ever answers "does this record contain the word
 * you typed" — the full name, or nothing. Prefix-anchoring the regex instead
 * (`^ali`) would keep an index in play but stop matching surnames, which is the
 * half people search by most.
 *
 * The trade is that an unanchored regex cannot use a B-tree index, so this is a
 * scan over the filtered set. That is fine at a roster's scale; if the
 * collections ever reach the point where it is not, the replacement is Atlas
 * Search or an n-gram index, not a return to `$text`.
 */
export type SearchFilter = { $or: Record<string, RegExp>[] };

export const buildSearchFilter = (
  search: string | undefined,
  fields: readonly string[],
): SearchFilter | undefined => {
  const term = search?.trim();
  if (!term) return undefined;

  const pattern = new RegExp(escapeRegex(term), 'i');

  return { $or: fields.map((field) => ({ [field]: pattern })) };
};
