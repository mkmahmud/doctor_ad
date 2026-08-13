"use client";

import { Search, X } from "lucide-react";
import { memo } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Doctor } from "@/types/doctor";

export interface PatientFilterState {
  search: string;
  doctorId: string;
  condition: string;
  from: string;
  to: string;
}

export const EMPTY_PATIENT_FILTERS: PatientFilterState = {
  search: "",
  doctorId: "",
  condition: "",
  from: "",
  to: "",
};

/** Radix cannot hold "" as an item value, so "all" stands in for no filter. */
const ALL_DOCTORS = "all";

export const hasActivePatientFilters = (filters: PatientFilterState): boolean =>
  Object.values(filters).some((value) => value !== "");

interface Props {
  filters: PatientFilterState;
  /**
   * The roster, for the doctor picker. Empty until it loads; the control is
   * never disabled while it does, since a disabled field paints its own
   * background and would break the row.
   */
  doctors: Doctor[];
  onChange: (patch: Partial<PatientFilterState>) => void;
  onReset: () => void;
}

/**
 * Each control maps to a query parameter the API already accepts, so the
 * filtering happens in the database and the table only holds one page.
 */
export const PatientsFilters = memo(function PatientsFilters({
  filters,
  doctors,
  onChange,
  onReset,
}: Props) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
          <Label htmlFor="patient-search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="patient-search"
              type="search"
              className="pl-8"
              placeholder="Patient name"
              value={filters.search}
              onChange={(event) => onChange({ search: event.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="patient-doctor">Doctor</Label>
          <Select
            value={filters.doctorId || ALL_DOCTORS}
            onValueChange={(value) =>
              onChange({ doctorId: value === ALL_DOCTORS ? "" : value })
            }
          >
            <SelectTrigger id="patient-doctor">
              <SelectValue placeholder="All doctors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_DOCTORS}>All doctors</SelectItem>
              {doctors.map((doctor) => (
                <SelectItem key={doctor._id} value={doctor._id}>
                  {doctor.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="patient-condition">Condition</Label>
          <Input
            id="patient-condition"
            placeholder="Hypertension"
            value={filters.condition}
            onChange={(event) => onChange({ condition: event.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="patient-from">Added from</Label>
            <Input
              id="patient-from"
              type="date"
              max={filters.to || undefined}
              value={filters.from}
              onChange={(event) => onChange({ from: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="patient-to">Added to</Label>
            <Input
              id="patient-to"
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
          Search matches any part of a patient name as you type. The condition filter
          matches exactly.
        </p>

        {hasActivePatientFilters(filters) ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
});
