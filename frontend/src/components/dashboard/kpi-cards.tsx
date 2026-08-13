import { Activity, Stethoscope, UserRoundX, Users } from "lucide-react";
import { memo } from "react";

import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { formatCompact, formatRate } from "@/lib/format";
import type { DashboardTotals } from "@/types/dashboard";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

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
        // An average, so it keeps its decimal even when it lands on a whole
        // number — the backend already rounds to one place.
        value={formatRate(totals.averagePatientsPerDoctor)}
        hint="Average across all doctors"
        icon={Activity}
      />
      <StatCard
        label="Doctors without patients"
        value={formatCompact(totals.doctorsWithoutPatients)}
        hint="Nobody assigned yet"
        icon={UserRoundX}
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
      <StatCardSkeleton />
    </div>
  );
}
