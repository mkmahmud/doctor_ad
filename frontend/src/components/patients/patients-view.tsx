"use client";

import { Pencil, Trash2, UserRoundSearch, UserRoundX } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { DeletePatientDialog } from "@/components/patients/delete-patient-dialog";
import { EditPatientDialog } from "@/components/patients/edit-patient-dialog";
import {
  EMPTY_PATIENT_FILTERS,
  PatientsFilters,
  hasActivePatientFilters,
  type PatientFilterState,
} from "@/components/patients/patients-filters";
import { PatientsTable, patientColumns } from "@/components/patients/patients-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataPagination } from "@/components/ui/data-pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FiltersCard } from "@/components/ui/filters-card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useListFilters } from "@/hooks/use-list-filters";
import { useDoctors } from "@/hooks/use-doctors";
import { usePatients } from "@/hooks/use-patients";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ListPatientsQuery, Patient } from "@/types/patient";

/** Empty strings would change the cache key without changing the request. */
const orUndefined = (value: string) => (value === "" ? undefined : value);

const COLUMNS = patientColumns({ showDoctor: true, showAdded: true });

/**
 * The doctor picker needs the roster, not the patients. It is a small,
 * separate collection and the request is capped — this is the one list the
 * page loads in full, and only to label a filter.
 */
const DOCTOR_OPTIONS_QUERY = { limit: 100, sortBy: "name", sortOrder: "asc" } as const;

export function PatientsView() {
  const [patientToEdit, setPatientToEdit] = useState<Patient | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);

  // Typing does not fire a request per keystroke, and a filter change carries
  // its own page reset so the two never cost two requests.
  const { filters, settled, setFilters, setPage, reset } =
    useListFilters<PatientFilterState>(EMPTY_PATIENT_FILTERS);

  const query = useMemo<ListPatientsQuery>(
    () => ({
      page: settled.page,
      limit: DEFAULT_PAGE_SIZE,
      search: orUndefined(settled.filters.search.trim()),
      doctorId: orUndefined(settled.filters.doctorId),
      condition: orUndefined(settled.filters.condition.trim()),
      from: orUndefined(settled.filters.from),
      to: orUndefined(settled.filters.to),
    }),
    [settled],
  );

  const { data, isPending, isError, error, refetch, isPlaceholderData } = usePatients(query);
  const doctorsQuery = useDoctors(DOCTOR_OPTIONS_QUERY);

  const handleRetry = useCallback(() => void refetch(), [refetch]);

  const renderActions = useCallback(
    (patient: Patient) => (
      <>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Edit ${patient.name}`}
          onClick={() => setPatientToEdit(patient)}
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete ${patient.name}`}
          onClick={() => setPatientToDelete(patient)}
        >
          <Trash2 className="text-destructive" />
        </Button>
      </>
    ),
    [],
  );

  const filtersActive = hasActivePatientFilters(filters);

  const body = () => {
    if (isPending) return <TableSkeleton columns={COLUMNS} rows={DEFAULT_PAGE_SIZE} />;

    if (isError || !data) {
      return <ErrorState error={error} title="Could not load patients" onRetry={handleRetry} />;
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
          title="No patients match these filters"
          description="Try a different search term, or clear the filters to see everyone."
          action={
            <Button variant="outline" size="sm" onClick={reset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={UserRoundX}
          title="No patients yet"
          description="Patients are added from a doctor's page, since every patient belongs to one."
        />
      );
    }

    return (
      <div className="space-y-4">
        <PatientsTable
          patients={data.items}
          showDoctor
          showAdded
          total={data.meta.total}
          renderActions={renderActions}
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
      <PageHeader title="Patients" description="Patients and the doctors they see." />

      {/* Same card component as the doctors screen, so the two toolbars are
          the same surface rather than two that have to be kept in step. */}
      <FiltersCard>
        <PatientsFilters
          filters={filters}
          doctors={doctorsQuery.data?.items ?? []}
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

      <EditPatientDialog
        patient={patientToEdit}
        onOpenChange={(open) => {
          if (!open) setPatientToEdit(null);
        }}
      />

      <DeletePatientDialog
        patient={patientToDelete}
        onOpenChange={(open) => {
          if (!open) setPatientToDelete(null);
        }}
      />
    </>
  );
}
