import { createFileRoute, redirect } from "@tanstack/react-router";
import { readStoredUser, roleHome } from "@/lib/auth";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const user = readStoredUser();
    if (!user) throw redirect({ to: "/login" });
    throw redirect({ to: roleHome(user.role) });
  },
  component: () => null,
});
