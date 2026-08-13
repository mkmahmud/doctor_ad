import { Router } from 'express';

import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', dashboardController.getStats);

export default router;
