import { AppShell } from "@/components/layout/app-shell";

/**
 * Everything inside this route group renders in the application shell.
 * Routes that should not (a future sign-in screen) live outside it.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
