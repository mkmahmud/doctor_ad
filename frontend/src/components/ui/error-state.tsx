"use client";

import { RotateCw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { isApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  /** Anything a query threw — an `ApiError` is unwrapped for its message. */
  error?: unknown;
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

const messageOf = (error: unknown): string | undefined => {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return undefined;
};

/**
 * The failure counterpart to `EmptyState`. Pass the error from `useQuery` and
 * its `refetch` as `onRetry`.
 */
export function ErrorState({
  error,
  title = "Something went wrong",
  description,
  onRetry,
  className,
}: ErrorStateProps) {
  const detail = description ?? messageOf(error) ?? "Please try again in a moment.";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-14 text-center",
        className,
      )}
      role="alert"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-5" />
      </span>

      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">{detail}</p>
      </div>

      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RotateCw />
          Try again
        </Button>
      ) : null}
    </div>
  );
}
