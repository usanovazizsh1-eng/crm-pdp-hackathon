import type { Role } from "@/lib/app-config";
import type { DemoPageConfig } from "@/lib/demo-pages";
import { RequireRole } from "@/components/RequireRole";

export function ProtectedPlaceholderPage({
  role,
  page: _page,
}: {
  role: Role;
  page: DemoPageConfig;
}) {
  return (
    <RequireRole role={role}>
      <div />
    </RequireRole>
  );
}
