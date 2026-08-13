"use client";

import { Users } from "lucide-react";
import { memo, useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCount } from "@/lib/format";
import type { Doctor } from "@/types/doctor";

/** Header labels, reused by the loading skeleton so the layout matches. */
export const DOCTOR_COLUMNS = ["Doctor", "Specialization", "Hospital", "Phone", "Added", ""];

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

interface Props {
  doctors: Doctor[];
  /** Row count across every page — the footer reads the page against it. */
  total?: number;
  onViewPatients: (doctor: Doctor) => void;
}

/**
 * Secondary columns drop away on narrow screens rather than being squeezed;
 * the name and email always survive, and the table scrolls inside its own
 * container if it still runs out of room.
 */
export const DoctorsTable = memo(function DoctorsTable({ doctors, total, onViewPatients }: Props) {
  const specializationCount = useMemo(
    () => new Set(doctors.map((doctor) => doctor.specialization)).size,
    [doctors],
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Doctor</TableHead>
          <TableHead>Specialization</TableHead>
          <TableHead className="hidden md:table-cell">Hospital</TableHead>
          <TableHead className="hidden lg:table-cell">Phone</TableHead>
          <TableHead className="hidden xl:table-cell">Added</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {doctors.map((doctor) => (
          <TableRow key={doctor._id}>
            <TableCell>
              <div className="min-w-0">
                <p className="font-medium">{doctor.name}</p>
                <p className="truncate text-xs text-muted-foreground">{doctor.email}</p>
              </div>
            </TableCell>

            <TableCell>
              <Badge variant="secondary" className="font-normal">
                {doctor.specialization}
              </Badge>
            </TableCell>

            <TableCell className="hidden md:table-cell">{doctor.hospital}</TableCell>

            <TableCell className="hidden whitespace-nowrap tabular-nums lg:table-cell">
              {doctor.phone}
            </TableCell>

            <TableCell className="hidden whitespace-nowrap text-muted-foreground xl:table-cell">
              {dateFormat.format(new Date(doctor.createdAt))}
            </TableCell>

            <TableCell className="text-right">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onViewPatients(doctor)}
                aria-label={`View patients of ${doctor.name}`}
              >
                <Users />
                <span className="hidden sm:inline">Patients</span>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>

      {/* Footer summarises the page in the same frame as the rows, so the
          numbers do not live in a caption somewhere else on the screen. */}
      <TableFooter>
        <TableRow>
          <TableCell colSpan={6} className="py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-normal text-muted-foreground">
              <span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCount(doctors.length)}
                </span>{" "}
                {doctors.length === 1 ? "doctor" : "doctors"} on this page
                {total !== undefined ? ` · ${formatCount(total)} in total` : ""}
              </span>
              <span className="tabular-nums">
                {formatCount(specializationCount)}{" "}
                {specializationCount === 1 ? "specialization" : "specializations"} here
              </span>
            </div>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
});
