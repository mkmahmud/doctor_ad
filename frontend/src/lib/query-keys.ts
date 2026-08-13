import type { DashboardStatsQuery } from "@/types/dashboard";
import type { ListDoctorsQuery } from "@/types/doctor";
import type { DoctorPatientsQuery, ListPatientsQuery } from "@/types/patient";

/**
 * Every cache key in one place.
 *
 * Keys are built hierarchically — `["doctors"]` → `["doctors", "list"]` →
 * `["doctors", "list", query]` — so a mutation can invalidate a whole branch
 * (`queryKeys.doctors.all`) without knowing which filters are cached.
 */

const AUTH = ["auth"] as const;
const DOCTORS = ["doctors"] as const;
const PATIENTS = ["patients"] as const;
const DASHBOARD = ["dashboard"] as const;
const HEALTH = ["health"] as const;

export const queryKeys = {
  auth: {
    all: AUTH,
    session: () => [...AUTH, "session"] as const,
  },

  doctors: {
    all: DOCTORS,
    lists: () => [...DOCTORS, "list"] as const,
    list: (query: ListDoctorsQuery) => [...DOCTORS, "list", query] as const,
    details: () => [...DOCTORS, "detail"] as const,
    detail: (id: string) => [...DOCTORS, "detail", id] as const,
    /** Patients nested under one doctor. */
    patients: (id: string, query: DoctorPatientsQuery) =>
      [...DOCTORS, "detail", id, "patients", query] as const,
  },

  patients: {
    all: PATIENTS,
    lists: () => [...PATIENTS, "list"] as const,
    list: (query: ListPatientsQuery) => [...PATIENTS, "list", query] as const,
    details: () => [...PATIENTS, "detail"] as const,
    detail: (id: string) => [...PATIENTS, "detail", id] as const,
  },

  dashboard: {
    all: DASHBOARD,
    stats: (query: DashboardStatsQuery) => [...DASHBOARD, "stats", query] as const,
  },

  health: {
    all: HEALTH,
  },
} as const;
