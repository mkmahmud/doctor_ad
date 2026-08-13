import type { Request, Response } from 'express';

import * as doctorService from '../services/doctor.service';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse';
import { validated } from '../middleware/validate.middleware';
import type {
  CreateDoctorInput,
  ListDoctorsQuery,
  UpdateDoctorInput,
} from '../validators/doctor.validator';
import type { CreatePatientInput, DoctorPatientsQuery } from '../validators/patient.validator';

/** GET /api/doctors */
export const listDoctors = asyncHandler(async (req: Request, res: Response) => {
  const query = validated<ListDoctorsQuery>(req, 'query');
  const { items, total, page, limit } = await doctorService.listDoctors(query);

  return sendSuccess(res, items, 'Doctors retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** GET /api/doctors/:id */
export const getDoctor = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const doctor = await doctorService.getDoctorById(id);

  return sendSuccess(res, doctor, 'Doctor retrieved');
});

/** POST /api/doctors */
export const createDoctor = asyncHandler(async (req: Request, res: Response) => {
  const input = validated<CreateDoctorInput>(req, 'body');
  const doctor = await doctorService.createDoctor(input);

  return sendSuccess(res, doctor, 'Doctor created', 201);
});

/** PATCH /api/doctors/:id */
export const updateDoctor = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const input = validated<UpdateDoctorInput>(req, 'body');
  const doctor = await doctorService.updateDoctor(id, input);

  return sendSuccess(res, doctor, 'Doctor updated');
});

/** DELETE /api/doctors/:id */
export const deleteDoctor = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  await doctorService.deleteDoctor(id);

  return sendSuccess(res, null, 'Doctor deleted');
});

/** GET /api/doctors/:id/patients */
export const listDoctorPatients = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const query = validated<DoctorPatientsQuery>(req, 'query');

  const { items, total, page, limit } = await doctorService.listDoctorPatients(id, query);

  return sendSuccess(res, items, 'Patients retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** POST /api/doctors/:id/patients */
export const addDoctorPatient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const input = validated<CreatePatientInput>(req, 'body');

  const patient = await doctorService.addDoctorPatient(id, input);

  return sendSuccess(res, patient, 'Patient added', 201);
});

/** DELETE /api/doctors/:id/patients/:patientId */
export const removeDoctorPatient = asyncHandler(async (req: Request, res: Response) => {
  const { id, patientId } = validated<{ id: string; patientId: string }>(req, 'params');
  await doctorService.removeDoctorPatient(id, patientId);

  return sendSuccess(res, null, 'Patient removed');
});
