import 'dotenv/config';
import { z } from 'zod';

/**
 * Environment is parsed and validated once, at boot. If anything required is
 * missing or malformed the process exits immediately with a readable message
 * rather than failing later at an unrelated call site.
 *
 * ADMIN_* are optional here: they are only consumed by the seed script, so the
 * API must be able to boot without them.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),

  CLIENT_URL: z.string().url('CLIENT_URL must be a valid URL'),

  ADMIN_NAME: z.string().min(1).optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');

  console.error(`\nInvalid environment configuration:\n${details}\n`);
  console.error('Copy .env.example to .env and fill in the missing values.\n');
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  port: raw.PORT,

  mongoUri: raw.MONGODB_URI,

  jwt: {
    secret: raw.JWT_SECRET,
    expiresIn: raw.JWT_EXPIRES_IN,
  },

  clientUrl: raw.CLIENT_URL,

  seedAdmin: {
    name: raw.ADMIN_NAME,
    email: raw.ADMIN_EMAIL,
    password: raw.ADMIN_PASSWORD,
  },
} as const;

export type Env = typeof env;
