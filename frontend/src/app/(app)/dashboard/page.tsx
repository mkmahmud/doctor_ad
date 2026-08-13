import { LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Activity across doctors and patients at a glance."
      />

      <EmptyState
        icon={LayoutDashboard}
        title="No dashboard yet"
        description="Stat cards and charts land here once the dashboard feature is built."
      />
    </>
  );
}
