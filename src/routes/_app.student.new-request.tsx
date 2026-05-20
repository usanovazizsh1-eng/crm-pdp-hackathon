import { createFileRoute } from "@tanstack/react-router";
import { ProtectedPlaceholderPage } from "@/components/protected-placeholder-page";
import { studentPages } from "@/lib/demo-pages";

export const Route = createFileRoute("/_app/student/new-request")({
  component: () => <ProtectedPlaceholderPage role="student" page={studentPages.newRequest} />,
});
