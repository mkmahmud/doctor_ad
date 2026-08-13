import type { DateRangeParams } from "@/types/api";

export const TIME_INTERVALS = ["day", "week", "month"] as const;

export type TimeInterval = (typeof TIME_INTERVALS)[number];

export interface DashboardTotals {
  doctors: number;
  patients: number;
  /** Rounded to one decimal place by the backend. */
  averagePatientsPerDoctor: number;
  doctorsWithoutPatients: number;
}

/** One bar of the "patients per doctor" chart. */
export interface PatientsPerDoctor {
  doctorId: string;
  doctorName: string;
  specialization: string;
  patientCount: number;
}

/**
 * One point of the registrations series. Empty buckets are filled in by the
 * backend, so the series is continuous and safe to plot as a line.
 */
export interface RegistrationBucket {
  /** `YYYY-MM-DD` — usable as an x-axis key as-is. */
  date: string;
  patients: number;
  doctors: number;
}

export interface DashboardStats {
  /** The window actually used, after defaults are applied. ISO strings. */
  range: { from: string; to: string; interval: TimeInterval };
  totals: DashboardTotals;
  patientsPerDoctor: PatientsPerDoctor[];
  registrationsOverTime: RegistrationBucket[];
}

/**
 * Query for `GET /dashboard/stats`. With no range the backend reports the
 * last 30 days.
 */
export interface DashboardStatsQuery extends DateRangeParams {
  interval?: TimeInterval;
  /** Rows in the per-doctor chart. Defaults to 10, capped at 50. */
  topDoctors?: number;
}
