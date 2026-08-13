import { z } from "zod";

import { objectIdSchema } from "@/validators/common";
import { PATIENT_GENDERS } from "@/types/patient";

/** Mirrors `backend/src/validators/patient.validator.ts`. */

const name = z.string().trim().min(2, "Name must be at least 2 characters").max(100);
// Coerced: a number input hands back a string.
const age = z.coerce
  .number()
  .int("Age must be a whole number")
  .min(0, "Age cannot be negative")
  .max(120, "Age must be 120 or below");
const gender = z.enum(PATIENT_GENDERS, {
  errorMap: () => ({ message: `Gender must be one of: ${PATIENT_GENDERS.join(", ")}` }),
});
const phone = z
  .string()
  .trim()
  .min(6, "Phone must be at least 6 characters")
  .max(20)
  .regex(/^[+\d][\d\s()-]*$/, "Phone may only contain digits, spaces, and + ( ) -");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
const condition = z.string().trim().min(2, "Condition is required").max(200);
const dateOfBirth = z.coerce
  .date()
  .refine((value) => value.getTime() <= Date.now(), "Date of birth cannot be in the future");

/**
 * `doctorId` is absent by design — on create it comes from the route
 * (`POST /doctors/:id/patients`), so a body field could contradict the URL.
 */
export const createPatientSchema = z.object({
  name,
  age,
  gender,
  phone,
  condition,
  email: email.optional(),
  dateOfBirth: dateOfBirth.optional(),
});

/** Update may also reassign the patient to another doctor. */
export const updatePatientSchema = createPatientSchema
  .extend({ doctorId: objectIdSchema })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Provide at least one field to update");

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
