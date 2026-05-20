import { createFileRoute } from "@tanstack/react-router";
import { ProtectedPlaceholderPage } from "@/components/protected-placeholder-page";
import { studentPages } from "@/lib/demo-pages";

export const Route = createFileRoute("/_app/student/scores")({
  component: () => <ProtectedPlaceholderPage role="student" page={studentPages.scores} />,
});
