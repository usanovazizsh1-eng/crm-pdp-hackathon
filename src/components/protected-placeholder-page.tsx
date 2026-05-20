import type { Role } from "@/lib/app-config";
import type { DemoPageConfig } from "@/lib/demo-pages";
import { RequireRole } from "@/components/RequireRole";
import { PlaceholderPage } from "@/components/placeholder-page";

export function ProtectedPlaceholderPage({
  role,
  page,
}: {
  role: Role;
  page: DemoPageConfig;
}) {
  return (
    <RequireRole role={role}>
      <PlaceholderPage {...page} />
    </RequireRole>
  );
}
