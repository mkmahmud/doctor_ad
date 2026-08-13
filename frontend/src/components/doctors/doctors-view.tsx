"use client";

import { Stethoscope, UserRoundSearch } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { AddDoctorDialog } from "@/components/doctors/add-doctor-dialog";
import { DoctorPatientsSheet } from "@/components/doctors/doctor-patients-sheet";
import {
  DoctorsFilters,
  EMPTY_DOCTOR_FILTERS,
  hasActiveFilters,
  type DoctorFilterState,
} from "@/components/doctors/doctors-filters";
import { DOCTOR_COLUMNS, DoctorsTable } from "@/components/doctors/doctors-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataPagination } from "@/components/ui/data-pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FiltersCard } from "@/components/ui/filters-card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useListFilters } from "@/hooks/use-list-filters";
import { useDoctors } from "@/hooks/use-doctors";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Doctor, ListDoctorsQuery } from "@/types/doctor";

/** Empty strings would change the cache key without changing the request. */
const orUndefined = (value: string) => (value === "" ? undefined : value);

/**
 * Feeds the specialization dropdown. It is a separate, capped request rather
 * than a slice of the current page: the options must not change as the table
 * is filtered or paged.
 */
const SPECIALIZATION_OPTIONS_QUERY = {
  limit: 100,
  sortBy: "specialization",
  sortOrder: "asc",
} as const;

export function DoctorsView() {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Typing does not fire a request per keystroke, and a filter change carries
  // its own page reset so the two never cost two requests.
  const { filters, settled, setFilters, setPage, reset } =
    useListFilters<DoctorFilterState>(EMPTY_DOCTOR_FILTERS);

  const query = useMemo<ListDoctorsQuery>(
    () => ({
      page: settled.page,
      limit: DEFAULT_PAGE_SIZE,
      search: orUndefined(settled.filters.search.trim()),
      specialization: orUndefined(settled.filters.specialization.trim()),
      hospital: orUndefined(settled.filters.hospital.trim()),
      from: orUndefined(settled.filters.from),
      to: orUndefined(settled.filters.to),
    }),
    [settled],
  );

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useDoctors(query);
  const rosterQuery = useDoctors(SPECIALIZATION_OPTIONS_QUERY);

  // The roster arrives sorted by specialization, so a pass for uniqueness is
  // all the option list needs.
  const specializations = useMemo(
    () => [...new Set((rosterQuery.data?.items ?? []).map((doctor) => doctor.specialization))],
    [rosterQuery.data],
  );

  const handleRetry = useCallback(() => void refetch(), [refetch]);
  const filtersActive = hasActiveFilters(filters);

  const body = () => {
    if (isPending) return <TableSkeleton columns={DOCTOR_COLUMNS} rows={DEFAULT_PAGE_SIZE} />;

    if (isError || !data) {
      return (
        <ErrorState error={error} title="Could not load doctors" onRetry={handleRetry} />
      );
    }

    if (data.items.length === 0) {
      // Reachable when the result set shrinks under someone who is deep in the
      // pages. Without a way back they would be stranded: the pagination only
      // renders alongside rows.
      if (data.meta.page > 1) {
        return (
          <EmptyState
            icon={UserRoundSearch}
            title="Nothing on this page"
            description="These results no longer reach this far."
            action={
              <Button variant="outline" size="sm" onClick={() => setPage(1)}>
                Back to first page
              </Button>
            }
          />
        );
      }

      return filtersActive ? (
        <EmptyState
          icon={UserRoundSearch}
          title="No doctors match these filters"
          description="Try a different search term, or clear the filters to see everyone."
          action={
            <Button variant="outline" size="sm" onClick={reset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={Stethoscope}
          title="No doctors yet"
          description="Add the first doctor to start tracking patients."
        />
      );
    }

    return (
      <div className="space-y-4">
        <DoctorsTable
          doctors={data.items}
          total={data.meta.total}
          onViewPatients={setSelectedDoctor}
        />
        <DataPagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          total={data.meta.total}
          pageSize={data.meta.limit}
          onPageChange={setPage}
          disabled={isPlaceholderData}
        />
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Every doctor on the roster."
        actions={<AddDoctorDialog />}
      />

      {/* Same card component as the patients screen, so the two toolbars are
          the same surface rather than two that have to be kept in step. */}
      <FiltersCard>
        <DoctorsFilters
          filters={filters}
          specializations={specializations}
          onChange={setFilters}
          onReset={reset}
        />
      </FiltersCard>

      <Card>
        {/* The previous page stays on screen while the next one loads, so
            paging and typing never collapse the table to a skeleton. */}
        <CardContent
          className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
          aria-busy={isPlaceholderData}
        >
          {body()}
        </CardContent>
      </Card>

      <DoctorPatientsSheet
        doctor={selectedDoctor}
        onOpenChange={(open) => {
          if (!open) setSelectedDoctor(null);
        }}
      />
    </>
  );
}
