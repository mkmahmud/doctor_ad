import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

/**
 * The surface every list screen's filter bar sits on.
 *
 * It exists so the doctors and patients toolbars cannot drift apart: they are
 * the same card, not two copies of the same markup that someone has to keep in
 * step by hand.
 */
export function FiltersCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
