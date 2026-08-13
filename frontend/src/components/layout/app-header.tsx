"use client";

import { usePathname } from "next/navigation";

import { findNavItem } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
 import { SidebarTrigger } from "@/components/ui/sidebar";

/**
 * Sticky top bar. The trigger collapses the rail on desktop and opens the
 * drawer on mobile, so one control covers both.
 */
export function AppHeader() {
  const pathname = usePathname();
  const current = findNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-4">
      <SidebarTrigger className="-ml-1" />
 
      <span className="truncate text-sm font-medium">{current?.title ?? "Doctor Tracker"}</span>

      <div className="ml-auto flex items-center gap-1">
         <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
