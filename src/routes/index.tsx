import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window === "undefined") throw redirect({ to: "/login" });
    const raw = localStorage.getItem("pdp.currentUser");
    if (!raw) throw redirect({ to: "/login" });
    try {
      const u = JSON.parse(raw);
      const map: Record<string, string> = { admin: "/admin", teacher: "/teacher", tutor: "/tutor", student: "/student" };
      throw redirect({ to: map[u.role] ?? "/login" });
    } catch (e) {
      throw e;
    }
  },
  component: () => null,
});
