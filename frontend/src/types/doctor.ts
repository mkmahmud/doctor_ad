import type { DateRangeParams, PaginationParams, SortOrder } from "@/types/api";

/**
 * A doctor as the API returns it — a lean Mongo document, so the key is `_id`
 * and the timestamps are ISO strings.
 */
export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * `GET /doctors/:id` adds the patient count. It is what explains a refused
 * delete: the backend returns 409 while a doctor still has patients.
 */
export interface DoctorDetail extends Doctor {
  patientCount: number;
}

export const DOCTOR_SORT_FIELDS = ["createdAt", "name", "specialization", "hospital"] as const;

export type DoctorSortField = (typeof DOCTOR_SORT_FIELDS)[number];

/** Query for `GET /doctors`. Every field is optional; the backend defaults. */
export interface ListDoctorsQuery extends PaginationParams, DateRangeParams {
  /** Full-text search across name and specialization. */
  search?: string;
  /** Exact match, not a partial one. */
  specialization?: string;
  /** Exact match, not a partial one. */
  hospital?: string;
  sortBy?: DoctorSortField;
  sortOrder?: SortOrder;
}
