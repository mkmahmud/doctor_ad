"use client";

import { useCallback, useMemo, useState } from "react";

import { ChartCard, ChartCardSkeleton } from "@/components/dashboard/chart-card";
import { KpiCards, KpiCardsSkeleton } from "@/components/dashboard/kpi-cards";
import { PatientsOverTimeChart } from "@/components/dashboard/patients-over-time-chart";
import { PatientsPerDoctorChart } from "@/components/dashboard/patients-per-doctor-chart";
import { RangeFilter } from "@/components/dashboard/range-filter";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { useDashboard } from "@/hooks/use-dashboard";
import {
  DEFAULT_RANGE,
  RANGE_CONFIG,
  buildRangeQuery,
  type DashboardRange,
} from "@/lib/dashboard-range";
import { cn } from "@/lib/utils";

const GRID = "grid gap-4 xl:grid-cols-5";

export function DashboardView() {
  const [range, setRange] = useState<DashboardRange>(DEFAULT_RANGE);

  // Memoised so the query object — and therefore the cache key — is stable
  // across renders. Rebuilding it every render would refetch every render.
  const query = useMemo(() => buildRangeQuery(range), [range]);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useDashboard(query);

  // Stable identity, so the memoised filter does not re-render on every tick.
  const handleRangeChange = useCallback((next: DashboardRange) => setRange(next), []);
  const handleRetry = useCallback(() => void refetch(), [refetch]);

  const header = (
    <PageHeader
      title="Dashboard"
      description="Activity across doctors and patients."
      actions={
        <RangeFilter value={range} onChange={handleRangeChange} disabled={isPending} />
      }
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <KpiCardsSkeleton />
        <div className={GRID}>
          <ChartCardSkeleton height={280} />
          <ChartCardSkeleton height={280} />
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        {header}
        <ErrorState
          error={error}
          title="Could not load the dashboard"
          onRetry={handleRetry}
        />
      </>
    );
  }

  const rangeLabel = RANGE_CONFIG[range].label.toLowerCase();

  return (
    <>
      {header}

      {/* While a new range loads, the previous render stays put at reduced
          opacity — no skeleton flash, no layout jump. */}
      <div
        className={cn(
          "flex flex-col gap-4 transition-opacity",
          isPlaceholderData && "pointer-events-none opacity-60",
        )}
        aria-busy={isPlaceholderData}
      >
        <KpiCards totals={data.totals} />

        <div className={GRID}>
          <ChartCard
            className="xl:col-span-3"
            title="Patients over time"
            description={`New patient registrations, ${rangeLabel}.`}
          >
            <PatientsOverTimeChart
              buckets={data.registrationsOverTime}
              interval={data.range.interval}
            />
          </ChartCard>

          <ChartCard
            className="xl:col-span-2"
            title="Patients per doctor"
            description="Busiest doctors by patients assigned."
          >
            <PatientsPerDoctorChart rows={data.patientsPerDoctor} />
          </ChartCard>
        </div>
      </div>
    </>
  );
}
