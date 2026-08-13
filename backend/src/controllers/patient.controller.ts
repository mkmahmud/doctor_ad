import type { Request, Response } from 'express';

import * as patientService from '../services/patient.service';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse';
import { validated } from '../middleware/validate.middleware';
import type { ListPatientsQuery, UpdatePatientInput } from '../validators/patient.validator';



/** GET /api/patients */
export const listPatients = asyncHandler(async (req: Request, res: Response) => {
  const query = validated<ListPatientsQuery>(req, 'query');
  const { items, total, page, limit } = await patientService.listPatients(query);

  return sendSuccess(res, items, 'Patients retrieved', 200, buildPaginationMeta(page, limit, total));
});

/** GET /api/patients/:id */
export const getPatient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const patient = await patientService.getPatientById(id);

  return sendSuccess(res, patient, 'Patient retrieved');
});

/** PATCH /api/patients/:id */
export const updatePatient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  const input = validated<UpdatePatientInput>(req, 'body');
  const patient = await patientService.updatePatient(id, input);

  return sendSuccess(res, patient, 'Patient updated');
});

/** DELETE /api/patients/:id */
export const deletePatient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = validated<{ id: string }>(req, 'params');
  await patientService.deletePatient(id);

  return sendSuccess(res, null, 'Patient deleted');
});
