import { createFileRoute } from "@tanstack/react-router";
import { ProtectedPlaceholderPage } from "@/components/protected-placeholder-page";
import { adminPages } from "@/lib/demo-pages";

export const Route = createFileRoute("/_app/admin/activity-requests")({
  component: () => <ProtectedPlaceholderPage role="admin" page={adminPages.activityRequests} />,
});
