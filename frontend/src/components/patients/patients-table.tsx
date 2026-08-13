"use client";

import { memo, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getPatientDoctorName, type Patient } from "@/types/patient";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

interface Props {
  patients: Patient[];
  /** Off inside a doctor's own view, where the doctor is already the context. */
  showDoctor?: boolean;
  showAdded?: boolean;
  renderActions: (patient: Patient) => ReactNode;
}

/**
 * One patient table for both views. The doctor-scoped sheet hides the doctor
 * and added columns; the patients page shows them.
 */
export function patientColumns({ showDoctor, showAdded }: Pick<Props, "showDoctor" | "showAdded">) {
  return [
    "Patient",
    ...(showDoctor ? ["Doctor"] : []),
    "Condition",
    "Phone",
    ...(showAdded ? ["Added"] : []),
    "",
  ];
}

export const PatientsTable = memo(function PatientsTable({
  patients,
  showDoctor = false,
  showAdded = false,
  renderActions,
}: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Patient</TableHead>
          {showDoctor ? <TableHead>Doctor</TableHead> : null}
          <TableHead>Condition</TableHead>
          <TableHead className="hidden sm:table-cell">Phone</TableHead>
          {showAdded ? <TableHead className="hidden xl:table-cell">Added</TableHead> : null}
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {patients.map((patient) => (
          <TableRow key={patient._id}>
            <TableCell>
              <p className="font-medium">{patient.name}</p>
              {/* `capitalize` is scoped to the gender: it would otherwise
                  title-case the email address alongside it. */}
              <p className="text-xs text-muted-foreground">
                {patient.age} · <span className="capitalize">{patient.gender}</span>
                {patient.email ? ` · ${patient.email}` : ""}
              </p>
            </TableCell>

            {showDoctor ? (
              <TableCell className="whitespace-nowrap">
                {/* Undefined only on the routes that do not populate the
                    doctor — this table is not used that way when showDoctor
                    is on, but the fallback keeps the cell honest. */}
                {getPatientDoctorName(patient) ?? "—"}
              </TableCell>
            ) : null}

            <TableCell>
              <Badge variant="secondary" className="font-normal">
                {patient.condition}
              </Badge>
            </TableCell>

            <TableCell className="hidden whitespace-nowrap tabular-nums sm:table-cell">
              {patient.phone}
            </TableCell>

            {showAdded ? (
              <TableCell className="hidden whitespace-nowrap text-muted-foreground xl:table-cell">
                {dateFormat.format(new Date(patient.createdAt))}
              </TableCell>
            ) : null}

            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">{renderActions(patient)}</div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
});
