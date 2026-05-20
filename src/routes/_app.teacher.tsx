import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/teacher")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/teacher") {
      throw redirect({ to: "/teacher/dashboard" });
    }
  },
  component: Outlet,
});
