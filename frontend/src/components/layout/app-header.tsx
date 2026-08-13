"use client";

import { usePathname, useRouter } from "next/navigation";

import { findNavItem } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useLogout, useSession } from "@/hooks/use-auth";
import { LOGIN_ROUTE } from "@/lib/constants";
import { notify } from "@/lib/toast";

/**
 * Sticky top bar. The trigger collapses the rail on desktop and opens the
 * drawer on mobile, so one control covers both.
 */
export function AppHeader() {
  const pathname = usePathname();
  const current = findNavItem(pathname);
  const router = useRouter();
  const { data: user } = useSession();
  const logout = useLogout();

  const handleSignOut = () => {
    if (logout.isPending) return;

    logout.mutate(undefined, {
      onSuccess: () => router.replace(LOGIN_ROUTE),
      onError: (error) => notify.error(error, "Could not sign you out"),
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-5">
      <SidebarTrigger className="-ml-1" />

      <span className="truncate text-base font-semibold">{current?.title ?? "Doctor Tracker"}</span>

      <div className="ml-auto flex items-center gap-1.5">
        <ThemeToggle />
        <UserMenu
          user={user ? { name: user.name, email: user.email } : undefined}
          onSignOut={handleSignOut}
        />
      </div>
    </header>
  );
}
