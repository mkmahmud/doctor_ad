import { toQueryParams } from "@/lib/query-params";
import { http } from "@/services/http";
import type { PaginatedResult } from "@/types/api";
import type { Doctor, DoctorDetail, ListDoctorsQuery } from "@/types/doctor";
import type { DoctorPatientsQuery, Patient } from "@/types/patient";
import type { CreateDoctorInput, UpdateDoctorInput } from "@/validators/doctor";
import type { CreatePatientInput } from "@/validators/patient";

/** One function per endpoint under `/doctors`. All routes require an admin session. */

/** `GET /doctors` */
export const listDoctors = (
  query: ListDoctorsQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<Doctor>> =>
  http.getList<Doctor>("/doctors", { params: toQueryParams(query), signal });

/** `GET /doctors/:id` — includes `patientCount`. */
export const getDoctor = (id: string, signal?: AbortSignal): Promise<DoctorDetail> =>
  http.get<DoctorDetail>(`/doctors/${id}`, { signal });

/** `POST /doctors` — 409 if the email is already taken. */
export const createDoctor = (input: CreateDoctorInput): Promise<Doctor> =>
  http.post<Doctor, CreateDoctorInput>("/doctors", input);

/** `PATCH /doctors/:id` */
export const updateDoctor = (id: string, input: UpdateDoctorInput): Promise<Doctor> =>
  http.patch<Doctor, UpdateDoctorInput>(`/doctors/${id}`, input);

/** `DELETE /doctors/:id` — 409 while the doctor still has patients. */
export const deleteDoctor = (id: string): Promise<null> => http.delete<null>(`/doctors/${id}`);

/**
 * `GET /doctors/:id/patients` — the doctor is not populated on these rows,
 * since it is already known from the path.
 */
export const listDoctorPatients = (
  id: string,
  query: DoctorPatientsQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<Patient>> =>
  http.getList<Patient>(`/doctors/${id}/patients`, { params: toQueryParams(query), signal });

/** `POST /doctors/:id/patients` — the only way to create a patient. */
export const addDoctorPatient = (
  id: string,
  input: CreatePatientInput,
): Promise<Patient> => http.post<Patient, CreatePatientInput>(`/doctors/${id}/patients`, input);

/** `DELETE /doctors/:id/patients/:patientId` — deletes the patient record. */
export const removeDoctorPatient = (id: string, patientId: string): Promise<null> =>
  http.delete<null>(`/doctors/${id}/patients/${patientId}`);
