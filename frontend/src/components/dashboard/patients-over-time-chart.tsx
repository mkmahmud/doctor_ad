"use client";

import { CalendarRange } from "lucide-react";
import { memo, useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ChartTooltipCard } from "@/components/dashboard/chart-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBucketLabel, formatBucketTick, formatCount } from "@/lib/format";
import type { RegistrationBucket, TimeInterval } from "@/types/dashboard";

const CHART_HEIGHT = 280;

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

interface Props {
  buckets: RegistrationBucket[];
  interval: TimeInterval;
}

/**
 * Patient registrations per bucket.
 *
 * One series, so it is an area rather than a line — and no legend: the card
 * title already says what is plotted, and a one-swatch box would just repeat
 * it. The fill is a 10% wash of the series hue, never a saturated block.
 */
export const PatientsOverTimeChart = memo(function PatientsOverTimeChart({
  buckets,
  interval,
}: Props) {
  const hasActivity = useMemo(
    () => buckets.some((bucket) => bucket.patients > 0),
    [buckets],
  );

  if (!hasActivity) {
    return (
      <EmptyState
        icon={CalendarRange}
        title="No registrations in this range"
        description="Pick a longer range, or add patients to see the trend."
        className="bg-transparent"
      />
    );
  }

  return (
    <div style={{ height: CHART_HEIGHT }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={buckets} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          {/* Horizontal hairlines only — vertical rules would fight the area. */}
          <CartesianGrid vertical={false} stroke="var(--border)" />

          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
            tick={AXIS_TICK}
            tickFormatter={(value: string) => formatBucketTick(value, interval)}
          />
          <YAxis
            allowDecimals={false}
            width={48}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            tickFormatter={formatCount}
          />

          <Tooltip
            // The crosshair finds the X, so the reader aims at a date rather
            // than at the 2px stroke.
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;

              return (
                <ChartTooltipCard
                  label={formatBucketLabel(String(label), interval)}
                  rows={[
                    {
                      name: "patients registered",
                      value: formatCount(Number(payload[0]?.value ?? 0)),
                    },
                  ]}
                />
              );
            }}
          />

          <Area
            // Linear, not monotone: registrations are whole counts per bucket,
            // and a smoothed curve would bulge between points into values that
            // were never recorded.
            type="linear"
            dataKey="patients"
            stroke="var(--chart-1)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="var(--chart-1)"
            fillOpacity={0.1}
            dot={false}
            // 2px ring in the surface colour keeps the marker legible where it
            // sits on the line.
            activeDot={{ r: 4, stroke: "var(--card)", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});
