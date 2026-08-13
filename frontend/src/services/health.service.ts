import { http } from "@/services/http";
import type { HealthStatus } from "@/types/health";

/** `GET /health` — public, and the one route that needs no session. */
export const getHealth = (signal?: AbortSignal): Promise<HealthStatus> =>
  http.get<HealthStatus>("/health", { signal });
