"use client";

import { Search, X } from "lucide-react";
import { memo } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DoctorFilterState {
  search: string;
  specialization: string;
  hospital: string;
  from: string;
  to: string;
}

export const EMPTY_DOCTOR_FILTERS: DoctorFilterState = {
  search: "",
  specialization: "",
  hospital: "",
  from: "",
  to: "",
};

export const hasActiveFilters = (filters: DoctorFilterState): boolean =>
  Object.values(filters).some((value) => value !== "");

interface Props {
  filters: DoctorFilterState;
  onChange: (patch: Partial<DoctorFilterState>) => void;
  onReset: () => void;
}

/**
 * Every field here is a query parameter the API already accepts, so filtering
 * happens in the database — the table only ever holds one page.
 */
export const DoctorsFilters = memo(function DoctorsFilters({ filters, onChange, onReset }: Props) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
          <Label htmlFor="doctor-search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="doctor-search"
              type="search"
              className="pl-8"
              placeholder="Name or specialization"
              value={filters.search}
              onChange={(event) => onChange({ search: event.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="doctor-specialization">Specialization</Label>
          <Input
            id="doctor-specialization"
            placeholder="Cardiology"
            value={filters.specialization}
            onChange={(event) => onChange({ specialization: event.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="doctor-hospital">Hospital</Label>
          <Input
            id="doctor-hospital"
            placeholder="Square Hospital"
            value={filters.hospital}
            onChange={(event) => onChange({ hospital: event.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="doctor-from">Added from</Label>
            <Input
              id="doctor-from"
              type="date"
              // Keeps the range valid: the API returns nothing for from > to
              // rather than complaining, which would look like "no results".
              max={filters.to || undefined}
              value={filters.from}
              onChange={(event) => onChange({ from: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doctor-to">Added to</Label>
            <Input
              id="doctor-to"
              type="date"
              min={filters.from || undefined}
              value={filters.to}
              onChange={(event) => onChange({ to: event.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Search matches names and specializations by whole word. The specialization and
          hospital filters match exactly.
        </p>

        {hasActiveFilters(filters) ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
});
