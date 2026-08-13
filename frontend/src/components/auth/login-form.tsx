"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/use-auth";
import { isApiError } from "@/lib/api-error";
import { DASHBOARD_ROUTE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { loginSchema, type LoginInput } from "@/validators/auth";

/** Only these two can carry a server-side field error. */
const FORM_FIELDS = ["email", "password"] as const;

const isFormField = (field: string): field is keyof LoginInput =>
  (FORM_FIELDS as readonly string[]).includes(field);

/**
 * "Remember me" only remembers the address. The session itself lives in an
 * HttpOnly cookie whose lifetime the API decides, so there is nothing about it
 * for the browser to extend from here — never store the password.
 */
const REMEMBERED_EMAIL_KEY = "doctor-tracker:remembered-email";

const subscribeToStorage = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
};

const readRememberedEmail = () => window.localStorage.getItem(REMEMBERED_EMAIL_KEY);

/** The server has no localStorage, so the first paint always renders unticked. */
const noRememberedEmail = () => null;

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const rememberedEmail = useSyncExternalStore(
    subscribeToStorage,
    readRememberedEmail,
    noRememberedEmail,
  );

  // `null` until the box is touched, so the stored address decides the initial
  // tick and the click decides it from then on — no state to sync in an effect.
  const [rememberMeChoice, setRememberMeChoice] = useState<boolean | null>(null);
  const rememberMe = rememberMeChoice ?? rememberedEmail !== null;

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Prefilling is a write out to the form, not a render input, so it belongs in
  // an effect — and it only reruns if another tab changes the stored address.
  useEffect(() => {
    if (rememberedEmail) form.setValue("email", rememberedEmail);
  }, [form, rememberedEmail]);

  const onSubmit = form.handleSubmit((credentials) => {
    login.mutate(credentials, {
      onSuccess: () => {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBERED_EMAIL_KEY, credentials.email);
        } else {
          window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }

        router.replace(DASHBOARD_ROUTE);
      },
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

      <div className="flex items-center justify-between gap-3">
        {/* Sibling, not nested: a Radix checkbox is a <button>, which is a
            labelable element, so a click inside the label would be forwarded
            back to it and toggle the box a second time. */}
        <div className="flex items-center gap-2">
          <Checkbox
            id="remember-me"
            checked={rememberMe}
            disabled={isSubmitting}
            onCheckedChange={(checked) => setRememberMeChoice(checked === true)}
          />
          <Label htmlFor="remember-me" className="text-sm font-normal text-muted-foreground">
            Remember me
          </Label>
        </div>

        {/* There is no self-service reset flow — accounts are issued by an
            administrator — so this explains the route instead of faking one. */}
        <Button
          type="button"
          variant="link"
          size="xs"
          className="h-auto px-0 text-sm font-normal"
          onClick={() =>
            toast.info("Contact your administrator", {
              description: "Passwords are reset by the administrator who issued your account.",
            })
          }
        >
          Forgot password?
        </Button>
      </div>

      <Button
        type="submit"
        size="lg"
        className={cn("w-full", isSubmitting && "animate-pulse")}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
