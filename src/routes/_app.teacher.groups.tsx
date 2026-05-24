import { Outlet, createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { RequireRole } from "@/components/RequireRole";
import { Card, CardContent } from "@/components/ui/card";
import { useApp } from "@/lib/auth";

export const Route = createFileRoute("/_app/teacher/groups")({
  component: TeacherGroupsPage,
});

function TeacherGroupsPage() {
  const { teacherGroups, students } = useApp();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const isGroupsIndex = pathname === "/teacher/groups";

  if (!isGroupsIndex) {
    return (
      <RequireRole role="teacher">
        <Outlet />
      </RequireRole>
    );
  }

  return (
    <RequireRole role="teacher">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            O'qituvchi paneli
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Mening guruhlarim
          </h1>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {teacherGroups.map((group) => {
            const count = students.filter((student) => student.group === group).length;

            return (
              <Link
                key={group}
                to="/teacher/groups/$groupId"
                params={{ groupId: group }}
                className="block"
              >
                <Card className="rounded-[28px] border-border/70 bg-card/95 transition-transform duration-150 hover:-translate-y-1 hover:shadow-lg">
                  <CardContent className="flex h-full flex-col justify-between gap-6 p-6">
                    <div>
                      <div className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                        Guruh
                      </div>
                      <div className="mt-3 text-3xl font-semibold text-foreground">{group}</div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        Biriktirilgan talabalar soni: {count}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      Guruh talabalari
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </RequireRole>
  );
}
