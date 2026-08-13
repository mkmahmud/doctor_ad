"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/use-auth";
import { isApiError } from "@/lib/api-error";
import { DASHBOARD_ROUTE } from "@/lib/constants";
import { loginSchema, type LoginInput } from "@/validators/auth";

/** Only these two can carry a server-side field error. */
const FORM_FIELDS = ["email", "password"] as const;

const isFormField = (field: string): field is keyof LoginInput =>
  (FORM_FIELDS as readonly string[]).includes(field);

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit((credentials) => {
    login.mutate(credentials, {
      onSuccess: () => router.replace(DASHBOARD_ROUTE),
      onError: (error) => {
        // A 422 names the offending fields; a 401 does not, and its message is
        // shown in the alert instead.
        if (!isApiError(error)) return;

        for (const { field, message } of error.errors) {
          if (isFormField(field)) form.setError(field, { message });
        }
      },
    });
  });

  // Field-level messages are rendered beside their input; repeating them in the
  // alert would say the same thing twice.
  const alertMessage =
    login.error && (!isApiError(login.error) || login.error.errors.length === 0)
      ? login.error.message
      : null;

  const isSubmitting = login.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {alertMessage ? (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Sign in failed</AlertTitle>
          <AlertDescription>{alertMessage}</AlertDescription>
        </Alert>
      ) : null}

      <Field data-invalid={Boolean(form.formState.errors.email)}>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          placeholder="admin@example.com"
          disabled={isSubmitting}
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
        <FieldError errors={[form.formState.errors.email]} />
      </Field>

      <Field data-invalid={Boolean(form.formState.errors.password)}>
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={isSubmitting}
            aria-invalid={Boolean(form.formState.errors.password)}
            className="pr-9"
            {...form.register("password")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <FieldError errors={[form.formState.errors.password]} />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader className="animate-spin" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}
