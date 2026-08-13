import type { DateRangeParams, PaginationParams, SortOrder } from "@/types/api";

export const PATIENT_GENDERS = ["male", "female", "other"] as const;

export type PatientGender = (typeof PATIENT_GENDERS)[number];

/** The projection the backend populates onto a patient's `doctorId`. */
export interface DoctorRef {
  _id: string;
  name: string;
  specialization: string;
}

export interface Patient {
  _id: string;
  /**
   * Populated to a `DoctorRef` by the `/patients` routes, but left as a bare
   * id string by the routes nested under a doctor — the doctor is already
   * known there, so the backend does not join it. Read it through
   * `getPatientDoctorId` / `getPatientDoctorName` rather than branching inline.
   */
  doctorId: DoctorRef | string;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: string;
  dateOfBirth?: string;
  createdAt: string;
  updatedAt: string;
}

export const isDoctorRef = (value: Patient["doctorId"]): value is DoctorRef =>
  typeof value === "object" && value !== null;

export const getPatientDoctorId = (patient: Patient): string =>
  isDoctorRef(patient.doctorId) ? patient.doctorId._id : patient.doctorId;

/** Undefined when the response did not populate the doctor. */
export const getPatientDoctorName = (patient: Patient): string | undefined =>
  isDoctorRef(patient.doctorId) ? patient.doctorId.name : undefined;

export const PATIENT_SORT_FIELDS = ["createdAt", "name", "age", "condition"] as const;

export type PatientSortField = (typeof PATIENT_SORT_FIELDS)[number];

/** Query for `GET /patients`. */
export interface ListPatientsQuery extends PaginationParams, DateRangeParams {
  /** Full-text search across patient names. */
  search?: string;
  /** Exact match, not a partial one. */
  condition?: string;
  doctorId?: string;
  gender?: PatientGender;
  minAge?: number;
  maxAge?: number;
  sortBy?: PatientSortField;
  sortOrder?: SortOrder;
}

/**
 * Query for `GET /doctors/:id/patients`. The doctor comes from the path, so
 * this is the list query without `doctorId`, `gender` or the age bounds.
 */
export type DoctorPatientsQuery = Omit<
  ListPatientsQuery,
  "doctorId" | "gender" | "minAge" | "maxAge"
>;
