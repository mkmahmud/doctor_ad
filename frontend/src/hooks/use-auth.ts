"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import * as authService from "@/services/auth.service";
import type { User } from "@/types/auth";
import type { LoginInput } from "@/validators/auth";

/**
 * The session, read from `GET /auth/me`. `data` is `null` when signed out —
 * that is a resolved state, not an error, so `isPending` is false either way.
 */
export function useSession() {
  return useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: ({ signal }) => authService.getSession(signal),
    // The cookie can expire server-side, so this is worth re-checking on
    // mount, but not on every window focus.
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/**
 * Signing in. The returned user is written straight into the session cache, so
 * no refetch is needed before the app can render as authenticated.
 *
 * Navigation is left to the caller — pass `onSuccess` from the form.
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginInput) => authService.login(credentials),
    onSuccess: (user: User) => {
      queryClient.setQueryData(queryKeys.auth.session(), user);

      // Anything mounted before sign-in failed with a 401 and would otherwise
      // stay in that error state. Invalidating refetches it against the new
      // session; the auth branch is skipped so the user just written is kept.
      void queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
    },
  });
}

/**
 * Signing out. The whole cache is dropped rather than invalidated: everything
 * in it — doctors, patients, stats — belongs to the session that just ended.
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.auth.session(), null);
      queryClient.clear();
    },
  });
}
