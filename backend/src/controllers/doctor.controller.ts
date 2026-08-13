import type { Request, Response } from 'express';

import * as doctorService from '../services/doctor.service';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse';

/* ---------------------------------------------------------------------------
 * Doctor controllers — wired and protected, delegating to service stubs.
 * Each currently surfaces 501 until its service function is implemented.
 * ------------------------------------------------------------------------- */

/** GET /api/doctors */
export const listDoctors = asyncHandler(async (req: Request, res: Response) => {
  const { items, total, page, limit } = await doctorService.listDoctors({
    page: 1,
    limit: 10,
  });

  return sendSuccess(res, items, 'Doctors retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** GET /api/doctors/:id */
export const getDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.getDoctorById(req.params.id as string);
  return sendSuccess(res, doctor, 'Doctor retrieved');
});

/** POST /api/doctors */
export const createDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.createDoctor(req.body);
  return sendSuccess(res, doctor, 'Doctor created', 201);
});

/** PATCH /api/doctors/:id */
export const updateDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.updateDoctor(req.params.id as string, req.body);
  return sendSuccess(res, doctor, 'Doctor updated');
});

/** DELETE /api/doctors/:id */
export const deleteDoctor = asyncHandler(async (req: Request, res: Response) => {
  await doctorService.deleteDoctor(req.params.id as string);
  return sendSuccess(res, null, 'Doctor deleted');
});

/** GET /api/doctors/:id/patients */
export const listDoctorPatients = asyncHandler(async (req: Request, res: Response) => {
  const { items, total, page, limit } = await doctorService.listDoctorPatients(
    req.params.id as string,
    { page: 1, limit: 10 },
  );

  return sendSuccess(res, items, 'Patients retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** POST /api/doctors/:id/patients */
export const addDoctorPatient = asyncHandler(async (req: Request, res: Response) => {
  const patient = await doctorService.addDoctorPatient(req.params.id as string, req.body);
  return sendSuccess(res, patient, 'Patient added', 201);
});

/** DELETE /api/doctors/:id/patients/:patientId */
export const removeDoctorPatient = asyncHandler(async (req: Request, res: Response) => {
  await doctorService.removeDoctorPatient(
    req.params.id as string,
    req.params.patientId as string,
  );
  return sendSuccess(res, null, 'Patient removed');
});
