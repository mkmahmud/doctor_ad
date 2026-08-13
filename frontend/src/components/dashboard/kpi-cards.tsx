import { Activity, Stethoscope, Users } from "lucide-react";
import { memo } from "react";

import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { formatCompact, formatCount } from "@/lib/format";
import type { DashboardTotals } from "@/types/dashboard";

const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

/**
 * The three headline figures. Totals are all-time — they are not scoped by the
 * range filter, which only moves the time series, so the hints say so.
 */
export const KpiCards = memo(function KpiCards({ totals }: { totals: DashboardTotals }) {
  return (
    <div className={GRID}>
      <StatCard
        label="Total doctors"
        value={formatCompact(totals.doctors)}
        hint="All doctors on the roster"
        icon={Stethoscope}
      />
      <StatCard
        label="Total patients"
        value={formatCompact(totals.patients)}
        hint="All patients on record"
        icon={Users}
      />
      <StatCard
        label="Patients per doctor"
        value={formatCount(totals.averagePatientsPerDoctor)}
        hint="Average across all doctors"
        icon={Activity}
      />
    </div>
  );
});

export function KpiCardsSkeleton() {
  return (
    <div className={GRID}>
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
    </div>
  );
}
