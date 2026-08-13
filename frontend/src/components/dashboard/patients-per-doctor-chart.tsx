"use client";

import { UserRoundX } from "lucide-react";
import { memo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartTooltipCard } from "@/components/dashboard/chart-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCount } from "@/lib/format";
import type { PatientsPerDoctor } from "@/types/dashboard";

const ROW_HEIGHT = 34;
const MIN_HEIGHT = 200;
const NAME_WIDTH = 116;

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

/** Keeps a long name from eating the plot; the tooltip carries it in full. */
const truncate = (value: string, max = 16) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value;

/**
 * Patients assigned to each of the busiest doctors.
 *
 * Horizontal bars because the category labels are names, and every bar is the
 * same hue: doctors are a nominal category, so shading by count would encode
 * bar length twice and waste the only free channel.
 */
export const PatientsPerDoctorChart = memo(function PatientsPerDoctorChart({
  rows,
}: {
  rows: PatientsPerDoctor[];
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={UserRoundX}
        title="No patients assigned yet"
        description="Once patients are assigned to a doctor they appear here."
        className="bg-transparent"
      />
    );
  }

  return (
    <div style={{ height: Math.max(MIN_HEIGHT, rows.length * ROW_HEIGHT + 24) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />

          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            tickFormatter={formatCount}
          />
          <YAxis
            type="category"
            dataKey="doctorName"
            width={NAME_WIDTH}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            tickFormatter={(value: string) => truncate(value)}
          />

          <Tooltip
            // On bars the mark is the hit target; the cursor wash is the lift.
            cursor={{ fill: "var(--muted)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;

              const row = payload[0]?.payload as PatientsPerDoctor | undefined;
              if (!row) return null;

              return (
                <ChartTooltipCard
                  label={`${row.doctorName} · ${row.specialization}`}
                  rows={[{ name: "patients", value: formatCount(row.patientCount) }]}
                />
              );
            }}
          />

          <Bar
            dataKey="patientCount"
            fill="var(--chart-1)"
            maxBarSize={24}
            // Rounded at the data end, square at the baseline.
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          >
            {/* Bars label at the tip, in a text token — never the series colour. */}
            <LabelList
              dataKey="patientCount"
              position="right"
              offset={8}
              className="fill-foreground text-xs tabular-nums"
              formatter={(value) => formatCount(Number(value ?? 0))}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});
