import { Types } from 'mongoose';
import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .refine((value) => Types.ObjectId.isValid(value), 'Invalid id');

export const idParamSchema = z.object({
  id: objectIdSchema,
});

/**
 * Shared list-query shape. `limit` is capped so a client cannot request an
 * unbounded page and force a full-collection read.
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const dateRangeSchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});
