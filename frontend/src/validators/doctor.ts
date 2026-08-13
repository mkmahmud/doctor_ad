import { z } from "zod";

/** Mirrors `backend/src/validators/doctor.validator.ts`. */

const name = z.string().trim().min(2, "Name must be at least 2 characters").max(100);
const specialization = z.string().trim().min(2, "Specialization is required").max(100);
const hospital = z.string().trim().min(2, "Hospital is required").max(150);
const phone = z
  .string()
  .trim()
  .min(6, "Phone must be at least 6 characters")
  .max(20)
  .regex(/^[+\d][\d\s()-]*$/, "Phone may only contain digits, spaces, and + ( ) -");
const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address")
  .max(254);

export const createDoctorSchema = z.object({ name, specialization, hospital, phone, email });

/** PATCH accepts any subset, but not an empty body. */
export const updateDoctorSchema = createDoctorSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Provide at least one field to update");

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorInput = z.infer<typeof updateDoctorSchema>;
