import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu } from "lucide-react";
import { type ReactNode } from "react";

import { useApp } from "@/lib/auth";
import {
  getUserInitials,
  navigationByRole,
  roleLabels,
} from "@/lib/app-config";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (!currentUser) return null;

  const navItems = navigationByRole[currentUser.role];
  const currentPage = navItems.find((item) => item.to === pathname) ?? navItems[0];

  const onLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.08),_transparent_45%),linear-gradient(180deg,_rgba(248,250,252,1),_rgba(241,245,249,0.85))]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside className="hidden w-76 shrink-0 border-r border-border/70 bg-sidebar text-sidebar-foreground lg:flex lg:flex-col">
          <SidebarContent currentPath={pathname} />
          <div className="border-t border-sidebar-border/70 p-5">
            <div className="rounded-2xl border border-border/60 bg-background/70 p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground">
                Demo rejim
              </p>
              <Button variant="outline" className="mt-4 w-full" onClick={onLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Chiqish
              </Button>
            </div>
          </div>
        </aside>
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
            <div className="flex items-center gap-3 px-4 py-4 md:px-6">
              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="icon" aria-label="Menyuni ochish">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[86%] max-w-xs border-r bg-sidebar p-0 text-sidebar-foreground">
                    <SheetHeader className="border-b border-sidebar-border/70 p-5">
                      <SheetTitle>PDP Grant Monitoring</SheetTitle>
                    </SheetHeader>
                    <SidebarContent currentPath={pathname} mobile onLogout={onLogout} />
                  </SheetContent>
                </Sheet>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  PDP Grant Monitoring System
                </div>
                <div className="truncate text-lg font-semibold text-foreground md:text-2xl">
                  {currentPage.label}
                </div>
              </div>
              <div className="ml-auto flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 px-3 py-2 shadow-sm">
                <Avatar className="h-10 w-10 border border-border/60">
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {getUserInitials(currentUser.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden min-w-0 sm:block">
                  <div className="truncate text-sm font-semibold text-foreground">
                    {currentUser.fullName}
                  </div>
                </div>
                <Badge variant="secondary" className="rounded-full px-3 py-1">
                  {roleLabels[currentUser.role]}
                </Badge>
              </div>
            </div>
          </header>
          <main className="flex-1 px-4 py-5 md:px-6 md:py-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

function SidebarContent({
  currentPath,
  mobile = false,
  onLogout,
}: {
  currentPath: string;
  mobile?: boolean;
  onLogout?: () => void;
}) {
  const { currentUser } = useApp();

  if (!currentUser) return null;

  const navItems = navigationByRole[currentUser.role];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-sidebar-border/70 px-5 py-6">
        <div className="text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground">
          Dashboard demo
        </div>
        <div className="mt-2 text-xl font-semibold text-sidebar-foreground">
          PDP Grant Monitoring
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.to;

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-primary/15"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {mobile ? (
        <div className="border-t border-sidebar-border/70 p-4">
          <Button variant="outline" className="w-full bg-background/80" onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Chiqish
          </Button>
        </div>
      ) : null}
    </div>
  );
}
