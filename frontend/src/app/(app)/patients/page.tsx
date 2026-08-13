import { Users } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Patients" };

export default function PatientsPage() {
  return (
    <>
      <PageHeader title="Patients" description="Patients and the doctors they see." />

      <EmptyState
        icon={Users}
        title="No patients yet"
        description="The patient list, filters and forms land here once the feature is built."
      />
    </>
  );
}
