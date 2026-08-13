"use client";

import { memo, useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCount, formatPercent, formatRate } from "@/lib/format";
import type { PatientsPerDoctor } from "@/types/dashboard";

/**
 * The table view of the per-doctor chart.
 *
 * It is not a fallback — it is the readable half of the pair: the chart shows
 * the shape, this gives exact figures, the share each doctor carries, and a
 * footer that totals the column so the parts can be checked against the whole.
 * The share bar is a redundant encoding of the number printed beside it, never
 * the only way to read the row.
 */
export const PatientsPerDoctorTable = memo(function PatientsPerDoctorTable({
  rows,
}: {
  rows: PatientsPerDoctor[];
}) {
  const total = useMemo(
    () => rows.reduce((sum, row) => sum + row.patientCount, 0),
    [rows],
  );

  // Bars are scaled against the busiest doctor, so the longest fills the cell;
  // the share column stays a share of the total and the two never blur.
  const busiest = useMemo(
    () => rows.reduce((max, row) => Math.max(max, row.patientCount), 0),
    [rows],
  );

  if (rows.length === 0) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10 text-right tabular-nums">#</TableHead>
          <TableHead>Doctor</TableHead>
          <TableHead className="hidden sm:table-cell">Specialization</TableHead>
          <TableHead className="text-right">Patients</TableHead>
          <TableHead className="w-40 text-right">Share</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {rows.map((row, index) => {
          const share = total === 0 ? 0 : row.patientCount / total;

          return (
            <TableRow key={row.doctorId}>
              <TableCell className="text-right text-muted-foreground tabular-nums">
                {index + 1}
              </TableCell>

              <TableCell className="font-medium">{row.doctorName}</TableCell>

              <TableCell className="hidden sm:table-cell">
                <Badge variant="secondary" className="font-normal">
                  {row.specialization}
                </Badge>
              </TableCell>

              <TableCell className="text-right font-medium tabular-nums">
                {formatCount(row.patientCount)}
              </TableCell>

              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <span
                    aria-hidden
                    className="hidden h-1.5 w-24 overflow-hidden rounded bg-muted sm:block"
                  >
                    <span
                      className="block h-full rounded bg-[var(--chart-1)]"
                      style={{
                        width: `${busiest === 0 ? 0 : (row.patientCount / busiest) * 100}%`,
                      }}
                    />
                  </span>
                  <span className="w-14 text-right text-muted-foreground tabular-nums">
                    {formatPercent(share)}
                  </span>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>

      <TableFooter>
        <TableRow>
          <TableCell colSpan={2} className="font-medium">
            {rows.length} doctors shown
          </TableCell>
          <TableCell className="hidden text-muted-foreground sm:table-cell">
            {formatRate(total / rows.length)} avg
          </TableCell>
          <TableCell className="text-right font-semibold tabular-nums">
            {formatCount(total)}
          </TableCell>
          <TableCell className="text-right text-muted-foreground tabular-nums">
            {formatPercent(total === 0 ? 0 : 1)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
});

/** Mirrors the table's shape so the card does not resize when data lands. */
export function PatientsPerDoctorTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-4 w-6" />
          <Skeleton className="h-4 flex-1 max-w-40" />
          <Skeleton className="ml-auto h-4 w-10" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
