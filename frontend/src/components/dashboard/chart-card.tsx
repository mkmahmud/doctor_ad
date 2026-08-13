import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({ title, description, children, className }: ChartCardProps) {
  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/**
 * Mirrors a chart card's header so the layout does not jump when data lands.
 * Pass `children` to stand in for something with more structure than a plot —
 * a table, say — instead of the default block.
 */
export function ChartCardSkeleton({
  height = 300,
  className,
  children,
}: {
  height?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-56" />
      </CardHeader>
      <CardContent>
        {children ?? <Skeleton className="w-full" style={{ height }} />}
      </CardContent>
    </Card>
  );
}

/**
 * A chart-sized tooltip. Values lead and labels follow — the reader already
 * knows the series and wants the number — and the series is keyed by a short
 * stroke rather than a filled box.
 */
export function ChartTooltipCard({
  label,
  rows,
}: {
  label: string;
  rows: { name: string; value: string }[];
}) {
  return (
    <div className="rounded border bg-popover px-3 py-2 text-popover-foreground shadow-md">
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      {rows.map((row) => (
        <p key={row.name} className="flex items-center gap-2 text-sm">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-[var(--chart-1)]" />
          <span className="font-semibold tabular-nums">{row.value}</span>
          <span className="text-muted-foreground">{row.name}</span>
        </p>
      ))}
    </div>
  );
}
