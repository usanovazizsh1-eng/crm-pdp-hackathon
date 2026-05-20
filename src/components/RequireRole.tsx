import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useApp, roleHome } from "@/lib/auth";
import type { Role } from "@/lib/app-config";

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  if (typeof window === "undefined") return null;
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" />;
  if (currentUser.role !== role) return <Navigate to={roleHome(currentUser.role)} />;
  return <>{children}</>;
}
