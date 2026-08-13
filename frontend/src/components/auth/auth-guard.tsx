"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-auth";
import { DASHBOARD_ROUTE, LOGIN_ROUTE } from "@/lib/constants";

/**
 * Route protection.
 *
 * The check is client-side and asks `GET /auth/me`, rather than inspecting the
 * cookie in Next middleware. The session cookie belongs to the API's domain,
 * and in production the API and this app are different sites — middleware
 * would see no cookie at all and lock everyone out. Asking the API is the one
 * check that holds in both environments, and it is also the only one that
 * catches a cookie that exists but has expired.
 */

/**
 * The wait is the app's own shape in skeleton form — sidebar, top bar, header
 * and card grid — so the session check reads as the page arriving rather than
 * as a blank screen with a spinner on it. The label is screen-reader only:
 * the layout already says what is coming.
 */
function AuthPending({ label }: { label: string }) {
  return (
    <div className="flex min-h-svh" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>

      <aside className="hidden w-[18.5rem] shrink-0 flex-col gap-6 border-r bg-sidebar p-3 md:flex">
        <div className="flex items-center gap-3 border-b pb-4">
          <Skeleton className="size-10 rounded" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>

        <div className="space-y-1">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
          <Skeleton className="size-9" />
          <Skeleton className="h-4 w-32" />
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="size-9" />
            <Skeleton className="size-9 rounded-full" />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>

          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Wraps everything that requires a signed-in admin. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError, error, refetch } = useSession();

  useEffect(() => {
    // Only a resolved "no session" redirects. A failed request is a different
    // problem and gets its own message below.
    if (!isPending && !isError && !user) {
      router.replace(LOGIN_ROUTE);
    }
  }, [isPending, isError, user, router]);

  if (isPending) {
    return <AuthPending label="Checking your session…" />;
  }

  if (isError) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <ErrorState
          className="max-w-md"
          error={error}
          title="Cannot reach the server"
          description="Your session could not be verified. Check your connection, then try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!user) {
    return <AuthPending label="Redirecting to sign in…" />;
  }

  return <>{children}</>;
}

/** The inverse: keeps a signed-in admin off the login page. */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending } = useSession();

  useEffect(() => {
    if (user) {
      router.replace(DASHBOARD_ROUTE);
    }
  }, [user, router]);

  if (isPending) {
    return <AuthPending label="Checking your session…" />;
  }

  if (user) {
    return <AuthPending label="Redirecting to your dashboard…" />;
  }

  return <>{children}</>;
}
