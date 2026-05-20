import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/tutor")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/tutor") {
      throw redirect({ to: "/tutor/dashboard" });
    }
  },
  component: Outlet,
});
