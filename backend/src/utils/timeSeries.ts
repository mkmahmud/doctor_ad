import type { TimeInterval } from '../validators/dashboard.validator';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Mirrors MongoDB's `$dateTrunc` in UTC, including its default Sunday week
 * start. The bucket boundaries produced here must match the ones the
 * aggregation produces, or filled gaps would not line up with real buckets.
 */
export const truncateUtc = (date: Date, interval: TimeInterval): Date => {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );

  if (interval === 'month') {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  }

  if (interval === 'week') {
    return new Date(d.getTime() - d.getUTCDay() * DAY_MS);
  }

  return d;
};

const nextBucket = (date: Date, interval: TimeInterval): Date => {
  if (interval === 'month') {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
  }

  return new Date(date.getTime() + (interval === 'week' ? 7 : 1) * DAY_MS);
};

/** `2026-03-14` — the x-axis key a charting library consumes directly. */
export const toBucketKey = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Emits every bucket in the range, including empty ones.
 *
 * Aggregation only returns buckets that had activity. Charting a series with
 * missing days draws a continuous line straight over the gaps, which reads as
 * steady activity rather than none — so the zeros are filled in here, over an
 * already-aggregated result rather than over documents.
 */
export const buildBuckets = (from: Date, to: Date, interval: TimeInterval): Date[] => {
  const buckets: Date[] = [];
  const end = truncateUtc(to, interval);

  let cursor = truncateUtc(from, interval);

  // Bounded by the validated range and the interval cap, so this cannot run
  // away — a multi-year daily range is the worst case, at ~365 entries a year.
  while (cursor <= end) {
    buckets.push(cursor);
    cursor = nextBucket(cursor, interval);
  }

  return buckets;
};
