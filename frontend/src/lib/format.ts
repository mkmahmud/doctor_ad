import type { TimeInterval } from "@/types/dashboard";

const decimalFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const rateFormatter = new Intl.NumberFormat("en", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percentFormatter = new Intl.NumberFormat("en", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Thousands-separated. Used for axis ticks and tooltip values. */
export const formatCount = (value: number): string => decimalFormatter.format(value);

/**
 * An average, always to one decimal — "4.0" rather than "4". A rate that
 * sometimes shows a decimal and sometimes does not reads as a count, and a
 * count is exactly what this figure is not.
 */
export const formatRate = (value: number): string => rateFormatter.format(value);

/** Share of a total, from a 0–1 fraction. */
export const formatPercent = (value: number): string => percentFormatter.format(value);

/** Compact above 10k, so a stat tile never wraps: 9,812 → 9,812; 12,400 → 12.4K. */
export const formatCompact = (value: number): string =>
  value >= 10_000 ? compactFormatter.format(value) : decimalFormatter.format(value);

const DAY_FORMAT = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });
const MONTH_FORMAT = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" });
const FULL_FORMAT = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/**
 * Bucket keys arrive as `YYYY-MM-DD`. They are parsed as UTC — the backend
 * truncates in UTC, so reading them in local time would shift a bucket into
 * the previous day for anyone west of Greenwich.
 */
const parseBucket = (key: string): Date => new Date(`${key}T00:00:00Z`);

/** Axis tick: short enough not to collide, long enough to place. */
export const formatBucketTick = (key: string, interval: TimeInterval): string =>
  interval === "month" ? MONTH_FORMAT.format(parseBucket(key)) : DAY_FORMAT.format(parseBucket(key));

/** Tooltip heading: unambiguous, and says what a week bucket means. */
export const formatBucketLabel = (key: string, interval: TimeInterval): string => {
  const date = parseBucket(key);

  if (interval === "month") return MONTH_FORMAT.format(date);
  if (interval === "week") return `Week of ${FULL_FORMAT.format(date)}`;
  return FULL_FORMAT.format(date);
};
