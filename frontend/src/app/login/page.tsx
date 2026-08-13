import { Stethoscope } from "lucide-react";
import type { Metadata } from "next";

import { GuestGuard } from "@/components/auth/auth-guard";
import { LoginForm } from "@/components/auth/login-form";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to ${APP_NAME}.`,
};

/**
 * Decorative mosaic behind the brand panel. Each entry is one grid cell — an
 * empty string leaves the cell blank, which is what gives the block its
 * staircase edge. Classes are written out in full so Tailwind keeps them.
 */
const TOP_TILES = [
  "", "", "bg-primary/25", "bg-primary/60", "", "bg-primary/15",
  "", "bg-primary/15", "", "bg-secondary", "bg-primary/70", "bg-primary/30",
  "", "", "bg-primary/40", "bg-primary", "bg-primary/20", "",
  "", "bg-muted", "bg-primary/25", "bg-primary/55", "", "bg-primary/15",
  "", "", "", "bg-primary/30", "", "",
];

const BOTTOM_TILES = [
  "bg-primary/30", "", "", "", "",
  "bg-primary/15", "bg-secondary", "", "bg-primary/20", "",
  "bg-primary/55", "bg-primary/25", "", "bg-primary/40", "bg-primary/15",
  "bg-primary", "bg-primary/60", "bg-primary/30", "bg-secondary", "bg-primary/50",
];

/**
 * Outside the `(app)` route group, so it renders without the sidebar and
 * header — there is nothing to navigate to until you are signed in.
 */
export default function LoginPage() {
  return (
    <GuestGuard>
      <main className="grid min-h-svh w-full bg-card lg:grid-cols-2">
        {/* Brand panel — decorative only, so it drops away below `lg`. */}
        <section
          aria-hidden
          className="relative hidden flex-col items-center justify-center overflow-hidden bg-linear-to-br from-secondary/60 via-muted/40 to-background p-10 lg:flex"
        >
          <div className="absolute -top-10 -right-6 grid grid-cols-6 gap-1.5">
            {TOP_TILES.map((tile, index) => (
              <span
                key={index}
                className={cn("size-12 rounded xl:size-16", tile || "bg-transparent")}
              />
            ))}
          </div>

          <div className="absolute -bottom-8 -left-6 grid grid-cols-5 gap-1.5">
            {BOTTOM_TILES.map((tile, index) => (
              <span
                key={index}
                className={cn("size-12 rounded xl:size-16", tile || "bg-transparent")}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-2 font-semibold">
              <span className="flex size-8 items-center justify-center rounded bg-primary text-primary-foreground">
                <Stethoscope className="size-4" />
              </span>
              {APP_NAME}
            </div>
            <h1 className="font-heading  text-3xl leading-tight font-bold text-balance xl:text-4xl">
              Every doctor, patient and visit in one place
              <span className="ml-1 inline-block size-2 rounded bg-primary align-middle xl:size-2.5" />
            </h1>
          </div>
        </section>

        {/* Form panel. Fills the viewport on its own below `lg`. */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:border-l">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="mb-3 flex size-9 items-center justify-center rounded bg-primary text-primary-foreground">
                <Stethoscope className="size-5" />
              </span>
              <h2 className="font-heading text-2xl font-semibold sm:text-3xl">Login</h2>
              <p className="text-xs text-muted-foreground">Please enter your details</p>
            </div>

            <LoginForm />
          </div>
        </section>
      </main>
    </GuestGuard>
  );
}
