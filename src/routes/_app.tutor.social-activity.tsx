import { createFileRoute } from "@tanstack/react-router";
import { ProtectedPlaceholderPage } from "@/components/protected-placeholder-page";
import { tutorPages } from "@/lib/demo-pages";

export const Route = createFileRoute("/_app/tutor/social-activity")({
  component: () => <ProtectedPlaceholderPage role="tutor" page={tutorPages.socialActivity} />,
});
