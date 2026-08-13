import { Router } from 'express';

import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { dashboardStatsQuerySchema } from '../validators/dashboard.validator';

const router = Router();

router.use(authenticate, requireAdmin);

router.get(
  '/stats',
  validate({ query: dashboardStatsQuerySchema }),
  dashboardController.getStats,
);

export default router;
