import type { Request, Response } from 'express';

import * as dashboardService from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { validated } from '../middleware/validate.middleware';
import type { DashboardStatsQuery } from '../validators/dashboard.validator';

/** GET /api/dashboard/stats */
export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const query = validated<DashboardStatsQuery>(req, 'query');
  const stats = await dashboardService.getDashboardStats(query);

  return sendSuccess(res, stats, 'Dashboard statistics retrieved');
});
