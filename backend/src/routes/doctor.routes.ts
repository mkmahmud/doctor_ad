import { Router } from 'express';

import * as doctorController from '../controllers/doctor.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createDoctorSchema,
  doctorIdParamSchema,
  doctorPatientParamsSchema,
  listDoctorsQuerySchema,
  updateDoctorSchema,
} from '../validators/doctor.validator';
import {
  createPatientSchema,
  doctorPatientsQuerySchema,
} from '../validators/patient.validator';

const router = Router();

router.use(authenticate, requireAdmin);

router
  .route('/')
  .get(validate({ query: listDoctorsQuerySchema }), doctorController.listDoctors)
  .post(validate({ body: createDoctorSchema }), doctorController.createDoctor);

router
  .route('/:id')
  .get(validate({ params: doctorIdParamSchema }), doctorController.getDoctor)
  .patch(
    validate({ params: doctorIdParamSchema, body: updateDoctorSchema }),
    doctorController.updateDoctor,
  )
  .delete(validate({ params: doctorIdParamSchema }), doctorController.deleteDoctor);

router
  .route('/:id/patients')
  .get(
    validate({ params: doctorIdParamSchema, query: doctorPatientsQuerySchema }),
    doctorController.listDoctorPatients,
  )
  .post(
    validate({ params: doctorIdParamSchema, body: createPatientSchema }),
    doctorController.addDoctorPatient,
  );

router.delete(
  '/:id/patients/:patientId',
  validate({ params: doctorPatientParamsSchema }),
  doctorController.removeDoctorPatient,
);

export default router;
