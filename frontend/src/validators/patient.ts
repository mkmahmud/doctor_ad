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

/**
 * The same rules, expressed over what a form actually holds: strings.
 *
 * `createPatientSchema` coerces, which is right for the wire but leaves the
 * *input* type as `unknown` for the coerced fields — unusable as form values.
 * This one takes strings, validates them, and transforms to the API shape, so
 * `z.input` is the form type and `z.output` is the request body.
 */
export const createPatientFormSchema = z
  .object({
    name,
    age: z
      .string()
      .trim()
      .min(1, "Age is required")
      .regex(/^\d{1,3}$/, "Age must be a whole number")
      .transform(Number)
      .refine((value) => value <= 120, "Age must be 120 or below"),
    gender: z.enum(PATIENT_GENDERS, {
      errorMap: () => ({ message: "Select a gender" }),
    }),
    phone,
    condition,
    // Optional fields arrive as "" from an untouched input; both are dropped
    // rather than sent, since the API rejects an empty string.
    email: z.union([z.literal(""), email]),
    dateOfBirth: z
      .string()
      .refine(
        (value) => value === "" || new Date(value).getTime() <= Date.now(),
        "Date of birth cannot be in the future",
      ),
  })
  .transform(
    (values): CreatePatientInput => ({
      ...values,
      email: values.email === "" ? undefined : values.email,
      dateOfBirth: values.dateOfBirth === "" ? undefined : new Date(values.dateOfBirth),
    }),
  );

export type CreatePatientFormValues = z.input<typeof createPatientFormSchema>;
