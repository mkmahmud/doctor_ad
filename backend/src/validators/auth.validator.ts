import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    // No format rules here — this validates a login attempt, not a new
    // password, and echoing complexity rules back would confirm nothing useful.
    .max(128, 'Password is too long'),
});

export type LoginInput = z.infer<typeof loginSchema>;
