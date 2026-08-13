import { toQueryParams } from "@/lib/query-params";
import { http } from "@/services/http";
import type { PaginatedResult } from "@/types/api";
import type { ListPatientsQuery, Patient } from "@/types/patient";
import type { UpdatePatientInput } from "@/validators/patient";

/**
 * One function per endpoint under `/patients`.
 *
 * There is no create here by design: a patient cannot exist without a doctor,
 * so creation lives on the doctor route (`doctorService.addDoctorPatient`).
 */

/** `GET /patients` — rows come with the doctor populated. */
export const listPatients = (
  query: ListPatientsQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<Patient>> =>
  http.getList<Patient>("/patients", { params: toQueryParams(query), signal });

/** `GET /patients/:id` */
export const getPatient = (id: string, signal?: AbortSignal): Promise<Patient> =>
  http.get<Patient>(`/patients/${id}`, { signal });

/** `PATCH /patients/:id` — `doctorId` reassigns the patient to another doctor. */
export const updatePatient = (id: string, input: UpdatePatientInput): Promise<Patient> =>
  http.patch<Patient, UpdatePatientInput>(`/patients/${id}`, input);

/** `DELETE /patients/:id` */
export const deletePatient = (id: string): Promise<null> => http.delete<null>(`/patients/${id}`);
