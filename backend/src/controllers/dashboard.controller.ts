import type { Request, Response } from 'express';

import * as dashboardService from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

/** GET /api/dashboard/stats */
export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await dashboardService.getDashboardStats({});
  return sendSuccess(res, stats, 'Dashboard statistics retrieved');
});
