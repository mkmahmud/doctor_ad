import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

/**
 * The application frame: sidebar, header and the content column every screen
 * renders into.
 *
 * `SidebarProvider` handles the responsive behaviour — a collapsible rail on
 * desktop, an off-canvas drawer under `md` — and persists the open state in a
 * cookie so it survives a reload.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />

      {/* SidebarInset already renders the <main> landmark, so the content
          column below it is a plain div. */}
      <SidebarInset className="min-w-0">
        <AppHeader />

        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
