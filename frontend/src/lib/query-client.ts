import { QueryClient, isServer } from "@tanstack/react-query";

import { isApiError } from "@/lib/api-error";

export const makeQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // Long enough that navigating back to a page does not refetch, short
        // enough that data stays believable.
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        // Retrying a 401/404/422 just repeats the same failure.
        retry: (failureCount, error) => {
          if (isApiError(error) && error.isClientError) return false;
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

/**
 * One client per request on the server, one shared client in the browser —
 * a module-level singleton on the server would leak one user's cache into
 * another user's response.
 */
export const getQueryClient = (): QueryClient => {
  if (isServer) return makeQueryClient();

  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
};
