"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { getDashboardStats } from "@/services/dashboard.service";
import type { DashboardStatsQuery } from "@/types/dashboard";

/**
 * Dashboard statistics for a date range and interval.
 *
 * The query object is part of the cache key, so changing the range or the
 * interval fetches and caches a separate result rather than overwriting one.
 */
export function useDashboard(query: DashboardStatsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(query),
    queryFn: ({ signal }) => getDashboardStats(query, signal),
    // Aggregates are expensive and change slowly; a couple of minutes of
    // staleness is a fair trade for not re-running them on every mount.
    staleTime: 2 * 60_000,
    // Changing the range swaps the key. Holding the previous result keeps the
    // charts on screen at reduced opacity instead of collapsing to skeletons.
    placeholderData: keepPreviousData,
  });
}
