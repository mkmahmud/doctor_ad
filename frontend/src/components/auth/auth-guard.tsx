"use client";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { ErrorState } from "@/components/ui/error-state";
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

function AuthPending({ label }: { label: string }) {
  return (
    <div
      className="flex min-h-svh flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
    >
      <Loader className="size-5 animate-spin text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{label}</p>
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
