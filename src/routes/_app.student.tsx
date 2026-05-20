import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/student")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/student") {
      throw redirect({ to: "/student/dashboard" });
    }
  },
  component: Outlet,
});
