import { toQueryParams } from "@/lib/query-params";
import { http } from "@/services/http";
import type { DashboardStats, DashboardStatsQuery } from "@/types/dashboard";

/**
 * `GET /dashboard/stats` — totals, the per-doctor breakdown and the
 * registrations series in one request. With no range the backend reports the
 * last 30 days.
 */
export const getDashboardStats = (
  query: DashboardStatsQuery = {},
  signal?: AbortSignal,
): Promise<DashboardStats> =>
  http.get<DashboardStats>("/dashboard/stats", { params: toQueryParams(query), signal });
