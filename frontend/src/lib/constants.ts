import { env } from "@/lib/env";

export const APP_NAME = env.appName;
export const APP_DESCRIPTION =
  "Track doctors, their patients and daily activity from one dashboard.";

/** Where the auth flow sends people. Kept here so the two guards agree. */
export const LOGIN_ROUTE = "/login";
export const DASHBOARD_ROUTE = "/dashboard";

/** Default page size for list endpoints — matches the backend's default. */
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
