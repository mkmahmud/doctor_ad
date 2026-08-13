import { Stethoscope } from "lucide-react";
import type { Metadata } from "next";

import { GuestGuard } from "@/components/auth/auth-guard";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to ${APP_NAME}.`,
};

/**
 * Outside the `(app)` route group, so it renders without the sidebar and
 * header — there is nothing to navigate to until you are signed in.
 */
export default function LoginPage() {
  return (
    <GuestGuard>
      <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-4">
        <div className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Stethoscope className="size-4" />
          </span>
          {APP_NAME}
        </div>

        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Administrator access only. Use the credentials issued to you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </main>
    </GuestGuard>
  );
}
