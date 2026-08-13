import { ApiError } from '../utils/ApiError';
import type { DoctorDocument } from '../models/doctor.model';
import type { PatientDocument } from '../models/patient.model';
import type { PaginatedResult } from '../types/common';

/* ---------------------------------------------------------------------------
 * Doctor module — structure only.
 *
 * The models, indexes, auth guards, validation pipeline, and error handling
 * these will run on are all in place. Each function below is the seam where
 * the query goes; the index each one is expected to use is noted so the
 * implementation can be checked against the plan with `.explain()`.
 *
 * See docs/DATABASE.md §6 for the full query-pattern map.
 * ------------------------------------------------------------------------- */

export interface ListDoctorsOptions {
  page: number;
  limit: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  from?: Date;
  to?: Date;
}

/** Index: doctor_search_text / { hospital | specialization: 1, createdAt: -1 } */
export const listDoctors = async (
  _options: ListDoctorsOptions,
): Promise<PaginatedResult<DoctorDocument>> => {
  throw ApiError.notImplemented('Doctor listing is not implemented yet');
};

export const getDoctorById = async (_id: string): Promise<DoctorDocument> => {
  throw ApiError.notImplemented('Doctor lookup is not implemented yet');
};

export const createDoctor = async (_input: unknown): Promise<DoctorDocument> => {
  throw ApiError.notImplemented('Doctor creation is not implemented yet');
};

export const updateDoctor = async (_id: string, _input: unknown): Promise<DoctorDocument> => {
  throw ApiError.notImplemented('Doctor update is not implemented yet');
};

/** Must refuse (409) when the doctor still has patients — see docs/DATABASE.md §5. */
export const deleteDoctor = async (_id: string): Promise<void> => {
  throw ApiError.notImplemented('Doctor deletion is not implemented yet');
};

/** Index: { doctorId: 1, createdAt: -1 } */
export const listDoctorPatients = async (
  _doctorId: string,
  _options: { page: number; limit: number },
): Promise<PaginatedResult<PatientDocument>> => {
  throw ApiError.notImplemented('Doctor patient listing is not implemented yet');
};

export const addDoctorPatient = async (
  _doctorId: string,
  _input: unknown,
): Promise<PatientDocument> => {
  throw ApiError.notImplemented('Adding a patient is not implemented yet');
};

export const removeDoctorPatient = async (
  _doctorId: string,
  _patientId: string,
): Promise<void> => {
  throw ApiError.notImplemented('Removing a patient is not implemented yet');
};
