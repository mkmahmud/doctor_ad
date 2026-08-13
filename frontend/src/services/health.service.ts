import { http } from "@/services/http";
import type { HealthStatus } from "@/types/health";

/**
 * The reference example for this folder: one function per endpoint, returning
 * the unwrapped payload. Feature services follow the same shape.
 */
export const getHealth = (signal?: AbortSignal): Promise<HealthStatus> =>
  http.get<HealthStatus>("/health", { signal });

export const healthKeys = {
  all: ["health"] as const,
};
