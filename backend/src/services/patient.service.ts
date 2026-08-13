import { ApiError } from '../utils/ApiError';
import type { PatientDocument } from '../models/patient.model';
import type { PaginatedResult } from '../types/common';

/* ---------------------------------------------------------------------------
 * Patient module — structure only. See doctor.service.ts for the convention.
 * ------------------------------------------------------------------------- */

export interface ListPatientsOptions {
  page: number;
  limit: number;
  search?: string;
  condition?: string;
  doctorId?: string;
  from?: Date;
  to?: Date;
}

/** Index: patient_search_text / { condition: 1, createdAt: -1 } / { createdAt: -1 } */
export const listPatients = async (
  _options: ListPatientsOptions,
): Promise<PaginatedResult<PatientDocument>> => {
  throw ApiError.notImplemented('Patient listing is not implemented yet');
};

export const getPatientById = async (_id: string): Promise<PatientDocument> => {
  throw ApiError.notImplemented('Patient lookup is not implemented yet');
};

export const updatePatient = async (_id: string, _input: unknown): Promise<PatientDocument> => {
  throw ApiError.notImplemented('Patient update is not implemented yet');
};

export const deletePatient = async (_id: string): Promise<void> => {
  throw ApiError.notImplemented('Patient deletion is not implemented yet');
};
