import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu } from "lucide-react";
import { type ReactNode, useState } from "react";

import { useApp } from "@/lib/auth";
import { getUserInitials, navigationByRole } from "@/lib/app-config";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
}

function isSidebarItemActive(currentPath: string, itemPath: string) {
  const normalizedCurrentPath =
    currentPath !== "/" && currentPath.endsWith("/") ? currentPath.slice(0, -1) : currentPath;
  const normalizedItemPath =
    itemPath !== "/" && itemPath.endsWith("/") ? itemPath.slice(0, -1) : itemPath;

  return (
    normalizedCurrentPath === normalizedItemPath ||
    normalizedCurrentPath.startsWith(`${normalizedItemPath}/`)
  );
}

export function AppShell({ children }: AppShellProps) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useState(false);

  if (!currentUser) return null;

  const navItems = navigationByRole[currentUser.role];

  const onLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.08),_transparent_45%),linear-gradient(180deg,_rgba(248,250,252,1),_rgba(241,245,249,0.85))]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside className="relative hidden w-20 shrink-0 lg:block">
          <div
            className={cn(
              "fixed left-0 top-0 z-50 h-screen overflow-hidden border-r border-border/70 bg-sidebar text-sidebar-foreground shadow-sm transition-all duration-300 ease-out",
              desktopSidebarExpanded ? "w-[320px] shadow-2xl" : "w-20",
            )}
            onMouseEnter={() => setDesktopSidebarExpanded(true)}
            onMouseLeave={() => setDesktopSidebarExpanded(false)}
          >
            <SidebarContent
              currentPath={pathname}
              onLogout={onLogout}
              expanded={desktopSidebarExpanded}
            />
          </div>
        </aside>
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <div className="border-b border-border/70 bg-background/85 px-4 py-4 backdrop-blur md:px-6 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Menyuni ochish">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[86%] max-w-xs border-r bg-sidebar p-0 text-sidebar-foreground"
              >
                <SheetHeader className="border-b border-sidebar-border/70 p-5">
                  <SheetTitle>PDP Grant Monitoring</SheetTitle>
                </SheetHeader>
                <SidebarContent currentPath={pathname} mobile onLogout={onLogout} />
              </SheetContent>
            </Sheet>
          </div>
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
  expanded = false,
}: {
  currentPath: string;
  mobile?: boolean;
  onLogout?: () => void;
  expanded?: boolean;
}) {
  const { currentUser } = useApp();

  if (!currentUser) return null;

  const navItems = navigationByRole[currentUser.role];

  if (!mobile) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex min-h-[92px] items-center border-b border-sidebar-border/70 px-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-background/85 text-sm font-semibold text-foreground shadow-sm">
            {getUserInitials(currentUser.fullName)}
          </div>
          <div
            className={cn(
              "ml-4 min-w-0 overflow-hidden transition-all duration-300 ease-out",
              expanded ? "max-w-[220px] opacity-100" : "max-w-0 opacity-0",
            )}
          >
            <div className="truncate text-base font-semibold text-sidebar-foreground">
              PDP Grant Monitoring
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isSidebarItemActive(currentPath, item.to);

            return (
              <Link key={item.to} to={item.to} className="block w-full">
                <div
                  className={cn(
                    "flex items-center overflow-hidden rounded-xl border border-transparent transition-all duration-300 ease-out",
                    expanded ? "h-14 w-full px-3" : "h-11 w-11",
                    active
                      ? "border-sidebar-primary/20 bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-primary/15"
                      : "text-muted-foreground hover:-translate-y-0.5 hover:border-sidebar-border/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-md",
                  )}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center">
                    <Icon className="h-5 w-5 shrink-0" />
                  </div>
                  <span
                    className={cn(
                      "overflow-hidden whitespace-nowrap transition-all duration-300 ease-out",
                      expanded ? "ml-3 max-w-[220px] opacity-100" : "ml-0 max-w-0 opacity-0",
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border/70 p-3">
          <button type="button" onClick={onLogout} className="block w-full cursor-pointer">
            <div
              className={cn(
                "flex items-center overflow-hidden rounded-xl border border-transparent text-destructive transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-destructive/15 hover:bg-destructive/10 hover:shadow-md",
                expanded ? "h-14 w-full px-3" : "h-11 w-11",
              )}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center">
                <LogOut className="h-5 w-5 shrink-0" />
              </div>
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap transition-all duration-300 ease-out",
                  expanded ? "ml-3 max-w-[220px] opacity-100" : "ml-0 max-w-0 opacity-0",
                )}
              >
                Chiqish
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-[92px] flex-col justify-center border-b border-sidebar-border/70 px-5 py-4">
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
          const active = isSidebarItemActive(currentPath, item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium transition-all",
                active
                  ? "border-sidebar-primary/20 bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-primary/15"
                  : "text-muted-foreground hover:-translate-y-0.5 hover:border-sidebar-border/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-md",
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
