/**
 * Specialization options for the doctor form.
 *
 * The API takes any 2–100 character string, so this list is a convenience for
 * the picker rather than a constraint the backend enforces. Filters do not use
 * it — those are built from the specializations the roster actually contains,
 * so a filter can never offer a value that returns nothing.
 */
export const SPECIALIZATIONS = [
  "Cardiology",
  "Dermatology",
  "Endocrinology",
  "Gastroenterology",
  "General Medicine",
  "Gynecology",
  "Hematology",
  "Nephrology",
  "Neurology",
  "Oncology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Rheumatology",
  "Urology",
] as const;
