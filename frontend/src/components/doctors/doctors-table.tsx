"use client";

import { Users } from "lucide-react";
import { memo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  onViewPatients: (doctor: Doctor) => void;
}

/**
 * Secondary columns drop away on narrow screens rather than being squeezed;
 * the name and email always survive, and the table scrolls inside its own
 * container if it still runs out of room.
 */
export const DoctorsTable = memo(function DoctorsTable({ doctors, onViewPatients }: Props) {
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
    </Table>
  );
});
