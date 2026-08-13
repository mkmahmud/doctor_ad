"use client";

import { memo, useMemo, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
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
  /** Row count across every page — the footer reads the page against it. */
  total?: number;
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
  total,
  renderActions,
}: Props) {
  const conditionCount = useMemo(
    () => new Set(patients.map((patient) => patient.condition)).size,
    [patients],
  );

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

      {/* Footer summarises the page in the same frame as the rows. */}
      <TableFooter>
        <TableRow>
          <TableCell colSpan={6} className="py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-normal text-muted-foreground">
              <span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCount(patients.length)}
                </span>{" "}
                {patients.length === 1 ? "patient" : "patients"} on this page
                {total !== undefined ? ` · ${formatCount(total)} in total` : ""}
              </span>
              <span className="tabular-nums">
                {formatCount(conditionCount)}{" "}
                {conditionCount === 1 ? "condition" : "conditions"} here
              </span>
            </div>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
});
