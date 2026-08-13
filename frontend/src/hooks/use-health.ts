"use client";

import { useQuery } from "@tanstack/react-query";

import { getHealth, healthKeys } from "@/services/health.service";

/**
 * Reference example for this folder: a hook wraps one service call and owns
 * its query key and caching policy. Feature hooks follow the same shape.
 */
export function useHealth() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: ({ signal }) => getHealth(signal),
    staleTime: 30_000,
    retry: false,
  });
}
