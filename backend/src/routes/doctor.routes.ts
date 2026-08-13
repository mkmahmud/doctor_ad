import { Router } from 'express';

import * as doctorController from '../controllers/doctor.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Authentication → admin authorization, applied to every route in this module.
router.use(authenticate, requireAdmin);

router.route('/').get(doctorController.listDoctors).post(doctorController.createDoctor);

router
  .route('/:id')
  .get(doctorController.getDoctor)
  .patch(doctorController.updateDoctor)
  .delete(doctorController.deleteDoctor);

router
  .route('/:id/patients')
  .get(doctorController.listDoctorPatients)
  .post(doctorController.addDoctorPatient);

router.delete('/:id/patients/:patientId', doctorController.removeDoctorPatient);

export default router;
