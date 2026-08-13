import { Stethoscope } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Doctors" };

export default function DoctorsPage() {
  return (
    <>
      <PageHeader title="Doctors" description="Every doctor on the roster." />

      <EmptyState
        icon={Stethoscope}
        title="No doctors yet"
        description="The doctor list, filters and forms land here once the feature is built."
      />
    </>
  );
}
