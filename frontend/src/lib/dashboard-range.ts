import type { DashboardStatsQuery, TimeInterval } from "@/types/dashboard";

export const DASHBOARD_RANGES = ["7d", "30d", "90d", "12m"] as const;

export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export const DEFAULT_RANGE: DashboardRange = "30d";

interface RangeConfig {
  label: string;
  days: number;
  /** Bucket width. Wider ranges use wider buckets, or the axis turns to mush. */
  interval: TimeInterval;
}

export const RANGE_CONFIG: Record<DashboardRange, RangeConfig> = {
  "7d": { label: "Last 7 days", days: 7, interval: "day" },
  "30d": { label: "Last 30 days", days: 30, interval: "day" },
  "90d": { label: "Last 90 days", days: 90, interval: "week" },
  "12m": { label: "Last 12 months", days: 365, interval: "month" },
};

/** `YYYY-MM-DD` in UTC, matching the bucket keys the backend returns. */
const toDateKey = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Builds the query for a preset.
 *
 * `from` is a date, not a timestamp, so the value is identical for every
 * render on a given day — the query object is part of the cache key, and a
 * `new Date()` in here would change it on every render and refetch forever.
 *
 * `to` is left off: the backend defaults it to now, which is what "last N
 * days" means, and keeping it out of the key avoids the same problem.
 */
export const buildRangeQuery = (range: DashboardRange): DashboardStatsQuery => {
  const { days, interval } = RANGE_CONFIG[range];
  const from = new Date();
  from.setUTCDate(from.getUTCDate() - days);

  return { from: toDateKey(from), interval, topDoctors: 10 };
};
