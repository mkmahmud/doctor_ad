import { z } from 'zod';

import { dateRangeSchema, objectIdSchema, paginationSchema } from './common.validator';

const name = z.string().trim().min(2, 'Name must be at least 2 characters').max(100);
const specialization = z.string().trim().min(2, 'Specialization is required').max(100);
const hospital = z.string().trim().min(2, 'Hospital is required').max(150);
const phone = z
  .string()
  .trim()
  .min(6, 'Phone must be at least 6 characters')
  .max(20)
  .regex(/^[+\d][\d\s()-]*$/, 'Phone may only contain digits, spaces, and + ( ) -');
const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);

export const createDoctorSchema = z
  .object({ name, specialization, hospital, phone, email })
  .strict();

export const updateDoctorSchema = createDoctorSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

const DOCTOR_SORT_FIELDS = ['createdAt', 'name', 'specialization', 'hospital'] as const;

export const listDoctorsQuerySchema = paginationSchema.merge(dateRangeSchema).extend({
  search: z.string().trim().min(1).max(100).optional(),
  specialization: z.string().trim().min(1).max(100).optional(),
  hospital: z.string().trim().min(1).max(150).optional(),
  sortBy: z.enum(DOCTOR_SORT_FIELDS).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const doctorIdParamSchema = z.object({ id: objectIdSchema });

export const doctorPatientParamsSchema = z.object({
  id: objectIdSchema,
  patientId: objectIdSchema,
});

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorInput = z.infer<typeof updateDoctorSchema>;
export type ListDoctorsQuery = z.infer<typeof listDoctorsQuerySchema>;
