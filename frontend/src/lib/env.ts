import { z } from "zod";

/**
 * Public environment variables, validated once at module load.
 *
 * `NEXT_PUBLIC_*` values are inlined into the bundle at build time, so they
 * must be referenced as full literals — `process.env[name]` would be left
 * untouched by the compiler and read as `undefined` in the browser.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url("NEXT_PUBLIC_API_BASE_URL must be an absolute URL, e.g. http://localhost:5000/api"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Doctor Tracker"),
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

if (!parsed.success) {
  // Failing loudly here beats a runtime of requests silently going to
  // `undefined/...`. Copy `.env.example` to `.env.local` to fix it.
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment configuration:\n${details}`);
}

const raw = parsed.data;

export const env = {
  /** Backend origin **including** the `/api` prefix. No trailing slash. */
  apiBaseUrl: raw.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, ""),
  appName: raw.NEXT_PUBLIC_APP_NAME,
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
} as const;
