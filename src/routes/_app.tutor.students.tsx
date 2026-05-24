import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/tutor/students")({
  beforeLoad: () => {
    throw redirect({ to: "/tutor/dashboard" });
  },
  component: () => null,
});
