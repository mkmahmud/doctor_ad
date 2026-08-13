import type { Request, Response } from 'express';
import mongoose from 'mongoose';

import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

const READY_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * GET /api/health
 *
 * Public and unauthenticated — a platform health check runs before any
 * session exists. It reports no data beyond liveness, so there is nothing
 * here worth protecting.
 *
 * Returns 503 when the database is not connected. A process that is listening
 * but cannot reach Mongo is not healthy, and reporting 200 there would let a
 * load balancer keep routing traffic to an instance that can only fail.
 */
export const getHealth = asyncHandler(async (_req: Request, res: Response) => {
  const state = mongoose.connection.readyState;
  const isConnected = state === 1;

  const payload = {
    status: isConnected ? 'ok' : 'degraded',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: READY_STATES[state] ?? 'unknown',
  };

  return sendSuccess(
    res,
    payload,
    isConnected ? 'API is healthy' : 'API is running but the database is unreachable',
    isConnected ? 200 : 503,
  );
});
