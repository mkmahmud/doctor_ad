import { z } from 'zod';

export const TIME_INTERVALS = ['day', 'week', 'month'] as const;

export type TimeInterval = (typeof TIME_INTERVALS)[number];

export const dashboardStatsQuerySchema = z
  .object({
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    interval: z.enum(TIME_INTERVALS).default('day'),
    // Caps the "patients per doctor" chart. A bar chart with hundreds of bars
    // is unreadable, and the limit is what keeps the $lookup small.
    topDoctors: z.coerce.number().int().positive().max(50).default(10),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '`from` must be on or before `to`',
    path: ['from'],
  });

export type DashboardStatsQuery = z.infer<typeof dashboardStatsQuerySchema>;
