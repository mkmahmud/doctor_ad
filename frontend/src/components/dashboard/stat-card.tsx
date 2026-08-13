import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
}

/**
 * A stat tile: label, value, one line of context.
 *
 * No delta — the API reports a single window with nothing to compare against,
 * and a percentage change invented on the client would be fiction. The figures
 * use proportional digits; `tabular-nums` is for columns, not display numbers.
 */
export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    // A hairline of brand green along the top edge ties the tiles together
    // without tinting the whole card and flattening the figure.
    <Card className="group relative overflow-hidden py-5 transition-shadow hover:shadow-sm">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-primary/70" />

      {/* The same icon again, oversized and barely there — a watermark that
          gives the tile a subject at a glance. Kept faint enough that the
          figure on top of it never loses contrast. */}
      <Icon
        aria-hidden
        strokeWidth={1.25}
        className="pointer-events-none absolute -right-5 -bottom-7 size-36 text-primary/8 transition-transform duration-300 group-hover:scale-105 dark:text-primary/12"
      />

      <CardContent className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-4xl font-semibold tracking-tight">{value}</p>
          {hint ? <p className="truncate text-xs text-muted-foreground">{hint}</p> : null}
        </div>

        <span className="flex size-11 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="relative overflow-hidden py-5">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-muted" />

      <CardContent className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="size-11" />
      </CardContent>
    </Card>
  );
}
