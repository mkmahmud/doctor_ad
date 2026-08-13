import { z } from "zod";

/**
 * Mirrors `backend/src/validators/auth.validator.ts` so the form rejects what
 * the API would reject, without a round trip. The server still validates —
 * this is a convenience, not the guarantee.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    // No complexity rules: this validates a login attempt, not a new password.
    .max(128, "Password is too long"),
});

export type LoginInput = z.infer<typeof loginSchema>;
