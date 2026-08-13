import { AuthGuard } from "@/components/auth/auth-guard";
import { AppShell } from "@/components/layout/app-shell";

/**
 * Everything inside this route group renders in the application shell and is
 * behind the auth guard — /dashboard, /doctors and /patients. Routes that
 * should be neither (the login screen) live outside it.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
