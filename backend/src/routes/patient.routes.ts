import { Router } from 'express';

import * as patientController from '../controllers/patient.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  listPatientsQuerySchema,
  patientIdParamSchema,
  updatePatientSchema,
} from '../validators/patient.validator';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', validate({ query: listPatientsQuerySchema }), patientController.listPatients);

router
  .route('/:id')
  .get(validate({ params: patientIdParamSchema }), patientController.getPatient)
  .patch(
    validate({ params: patientIdParamSchema, body: updatePatientSchema }),
    patientController.updatePatient,
  )
  .delete(validate({ params: patientIdParamSchema }), patientController.deletePatient);

export default router;
