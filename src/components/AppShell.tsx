import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { useApp } from "@/lib/auth";
import type { Role } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

interface NavItem { to: string; label: string; }

const NAV: Record<Role, NavItem[]> = {
  student: [
    { to: "/student", label: "Boshqaruv paneli" },
    { to: "/student/requests", label: "Mening arizalarim" },
  ],
  teacher: [
    { to: "/teacher", label: "Boshqaruv paneli" },
    { to: "/teacher/grades", label: "Oylik baho kiritish" },
  ],
  tutor: [
    { to: "/tutor", label: "Boshqaruv paneli" },
    { to: "/tutor/grades", label: "Tyutor baholari" },
  ],
  admin: [
    { to: "/admin", label: "Boshqaruv paneli" },
    { to: "/admin/students", label: "Talabalar" },
    { to: "/admin/requests", label: "Faollik arizalari" },
    { to: "/admin/ranking", label: "Grant reytingi" },
    { to: "/admin/risk", label: "Risk monitoring" },
    { to: "/admin/reports", label: "Hisobotlar" },
    { to: "/admin/audit", label: "Audit log" },
  ],
};

const ROLE_LABELS: Record<Role, string> = {
  student: "Talaba", teacher: "O‘qituvchi", tutor: "Tyutor", admin: "Administrator",
};

export function AppShell({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  if (!currentUser) return null;
  const items = NAV[currentUser.role];

  return (
    <div className="min-h-screen flex w-full bg-muted/30">
      <aside className="w-64 shrink-0 bg-card border-r flex flex-col">
        <div className="p-5 border-b">
          <div className="font-bold text-lg leading-tight">PDP Grant</div>
          <div className="text-xs text-muted-foreground">Monitoring System</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((it) => {
            const active = pathname === it.to;
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                }`}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t">
          <div className="px-2 py-2 mb-2">
            <div className="text-sm font-medium truncate">{currentUser.fullName}</div>
            <div className="text-xs text-muted-foreground">{ROLE_LABELS[currentUser.role]}</div>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => { logout(); navigate({ to: "/login" }); }}>
            <LogOut className="h-4 w-4 mr-2" /> Chiqish
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
