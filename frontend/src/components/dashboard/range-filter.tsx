"use client";

import { memo } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DASHBOARD_RANGES, RANGE_CONFIG, type DashboardRange } from "@/lib/dashboard-range";

interface Props {
  value: DashboardRange;
  onChange: (range: DashboardRange) => void;
  disabled?: boolean;
}

/**
 * The one filter on this page. It scopes the time series; the totals it sits
 * above are all-time, which the cards say themselves.
 */
export const RangeFilter = memo(function RangeFilter({ value, onChange, disabled }: Props) {
  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as DashboardRange)}
      disabled={disabled}
    >
      <SelectTrigger className="w-44" aria-label="Date range">
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {DASHBOARD_RANGES.map((range) => (
          <SelectItem key={range} value={range}>
            {RANGE_CONFIG[range].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});
