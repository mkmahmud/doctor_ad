import { z } from 'zod';

import { PATIENT_GENDERS } from '../models/patient.model';
import { dateRangeSchema, objectIdSchema, paginationSchema } from './common.validator';

const name = z.string().trim().min(2, 'Name must be at least 2 characters').max(100);
const age = z.coerce
  .number()
  .int('Age must be a whole number')
  .min(0, 'Age cannot be negative')
  .max(120, 'Age must be 120 or below');
const gender = z.enum(PATIENT_GENDERS, {
  errorMap: () => ({ message: `Gender must be one of: ${PATIENT_GENDERS.join(', ')}` }),
});
const phone = z
  .string()
  .trim()
  .min(6, 'Phone must be at least 6 characters')
  .max(20)
  .regex(/^[+\d][\d\s()-]*$/, 'Phone may only contain digits, spaces, and + ( ) -');
const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);
const condition = z.string().trim().min(2, 'Condition is required').max(200);
const dateOfBirth = z.coerce
  .date()
  .refine((value) => value.getTime() <= Date.now(), 'Date of birth cannot be in the future');

/**
 * `doctorId` is absent by design — it comes from the route
 * (`POST /api/doctors/:id/patients`), so a body field could otherwise
 * contradict the URL.
 */
export const createPatientSchema = z
  .object({
    name,
    age,
    gender,
    phone,
    condition,
    email: email.optional(),
    dateOfBirth: dateOfBirth.optional(),
  })
  .strict();

/** Reassigning a patient to another doctor is allowed here. */
export const updatePatientSchema = createPatientSchema
  .extend({ doctorId: objectIdSchema })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

const PATIENT_SORT_FIELDS = ['createdAt', 'name', 'age', 'condition'] as const;

export const listPatientsQuerySchema = paginationSchema.merge(dateRangeSchema).extend({
  search: z.string().trim().min(1).max(100).optional(),
  condition: z.string().trim().min(1).max(200).optional(),
  doctorId: objectIdSchema.optional(),
  gender: z.enum(PATIENT_GENDERS).optional(),
  minAge: z.coerce.number().int().min(0).max(120).optional(),
  maxAge: z.coerce.number().int().min(0).max(120).optional(),
  sortBy: z.enum(PATIENT_SORT_FIELDS).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/** Pagination-only query for the patients nested under one doctor. */
export const doctorPatientsQuerySchema = paginationSchema.merge(dateRangeSchema).extend({
  search: z.string().trim().min(1).max(100).optional(),
  condition: z.string().trim().min(1).max(200).optional(),
  sortBy: z.enum(PATIENT_SORT_FIELDS).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const patientIdParamSchema = z.object({ id: objectIdSchema });

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
export type ListPatientsQuery = z.infer<typeof listPatientsQuerySchema>;
export type DoctorPatientsQuery = z.infer<typeof doctorPatientsQuerySchema>;
