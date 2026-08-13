import type { Request, Response } from 'express';

import * as patientService from '../services/patient.service';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse';

/* ---------------------------------------------------------------------------
 * Patient controllers — wired and protected, delegating to service stubs.
 *
 * Creation is deliberately absent here: a patient cannot exist without a
 * doctor, so it lives at POST /api/doctors/:id/patients where the owning
 * doctor is part of the route rather than an optional body field.
 * ------------------------------------------------------------------------- */

/** GET /api/patients */
export const listPatients = asyncHandler(async (req: Request, res: Response) => {
  const { items, total, page, limit } = await patientService.listPatients({
    page: 1,
    limit: 10,
  });

  return sendSuccess(res, items, 'Patients retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** GET /api/patients/:id */
export const getPatient = asyncHandler(async (req: Request, res: Response) => {
  const patient = await patientService.getPatientById(req.params.id as string);
  return sendSuccess(res, patient, 'Patient retrieved');
});

/** PATCH /api/patients/:id */
export const updatePatient = asyncHandler(async (req: Request, res: Response) => {
  const patient = await patientService.updatePatient(req.params.id as string, req.body);
  return sendSuccess(res, patient, 'Patient updated');
});

/** DELETE /api/patients/:id */
export const deletePatient = asyncHandler(async (req: Request, res: Response) => {
  await patientService.deletePatient(req.params.id as string);
  return sendSuccess(res, null, 'Patient deleted');
});
