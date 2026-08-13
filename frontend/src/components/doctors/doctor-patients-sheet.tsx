"use client";

import { Search, Trash2, UserRoundSearch, UserRoundX } from "lucide-react";
import { useMemo, useState } from "react";

import { AddPatientDialog } from "@/components/patients/add-patient-dialog";
import { DeletePatientDialog } from "@/components/patients/delete-patient-dialog";
import { PatientsTable, patientColumns } from "@/components/patients/patients-table";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/ui/data-pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useListFilters } from "@/hooks/use-list-filters";
import { useDoctorPatients } from "@/hooks/use-doctors";
import { cn } from "@/lib/utils";
import type { Doctor } from "@/types/doctor";
import type { DoctorPatientsQuery, Patient } from "@/types/patient";

const PAGE_SIZE = 8;
const COLUMNS = patientColumns({ showDoctor: false, showAdded: false });

interface SearchFilter {
  search: string;
}

const EMPTY_SEARCH: SearchFilter = { search: "" };

interface PanelProps {
  doctor: Doctor;
}

/**
 * Mounted per doctor — keying it on the id resets the search box and the page
 * when a different doctor is opened, without an effect doing the resetting.
 */
function PatientsPanel({ doctor }: PanelProps) {
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);

  // Same settling rule as the full list pages: typing waits for the debounce
  // and brings its page reset with it; paging applies at once.
  const { filters, settled, setFilters, setPage, reset } =
    useListFilters<SearchFilter>(EMPTY_SEARCH);

  const query = useMemo<DoctorPatientsQuery>(() => {
    const term = settled.filters.search.trim();
    return { page: settled.page, limit: PAGE_SIZE, search: term === "" ? undefined : term };
  }, [settled]);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useDoctorPatients(
    doctor._id,
    query,
  );

  const search = filters.search;
  const handleSearchChange = (value: string) => setFilters({ search: value });

  const body = () => {
    if (isPending) return <TableSkeleton columns={COLUMNS} rows={5} />;

    if (isError || !data) {
      return (
        <ErrorState
          error={error}
          title="Could not load patients"
          onRetry={() => void refetch()}
        />
      );
    }

    if (data.items.length === 0) {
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

      return search ? (
        <EmptyState
          icon={UserRoundSearch}
          title="No patients match this search"
          description="Search matches any part of a patient name."
          action={
            <Button variant="outline" size="sm" onClick={reset}>
              Clear search
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={UserRoundX}
          title="No patients yet"
          description={`Add the first patient under ${doctor.name}.`}
        />
      );
    }

    return (
      <div className="space-y-4">
        {/* The doctor is the context here, so its column stays off. */}
        <PatientsTable
          patients={data.items}
          total={data.meta.total}
          renderActions={(patient) => (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${patient.name}`}
              onClick={() => setPatientToDelete(patient)}
            >
              <Trash2 className="text-destructive" />
            </Button>
          )}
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
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            className="pl-8"
            placeholder="Search patients by name"
            aria-label="Search patients"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>

        <AddPatientDialog doctorId={doctor._id} doctorName={doctor.name} />
      </div>

      <div
        className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
        aria-busy={isPlaceholderData}
      >
        {body()}
      </div>

      <DeletePatientDialog
        patient={patientToDelete}
        doctorId={doctor._id}
        onOpenChange={(open) => {
          if (!open) setPatientToDelete(null);
        }}
      />
    </div>
  );
}

interface Props {
  doctor: Doctor | null;
  onOpenChange: (open: boolean) => void;
}

export function DoctorPatientsSheet({ doctor, onOpenChange }: Props) {
  return (
    <Sheet open={Boolean(doctor)} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{doctor?.name ?? "Patients"}</SheetTitle>
          <SheetDescription>
            {doctor ? `${doctor.specialization} · ${doctor.hospital}` : null}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {doctor ? <PatientsPanel key={doctor._id} doctor={doctor} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
