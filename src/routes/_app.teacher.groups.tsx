import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp } from "@/lib/auth";
import { TEACHER_GROUP_FILTER_KEY } from "@/lib/teacher-mock-data";
import { calculateAverageScore, getCurrentMonthLabel, getStudentsByGroup } from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/groups")({
  component: TeacherGroupsPage,
});

function TeacherGroupsPage() {
  return (
    <RequireRole role="teacher">
      <TeacherGroupsContent />
    </RequireRole>
  );
}

function TeacherGroupsContent() {
  const navigate = useNavigate();
  const { currentUser, teacherStudents, teacherScores } = useApp();
  const currentMonth = getCurrentMonthLabel();
  const groups = currentUser?.assignedGroups ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Guruhlar monitoringi
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Mening guruhlarim</h1>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {groups.map((group) => {
          const students = getStudentsByGroup(group, teacherStudents);
          const groupScores = teacherScores.filter(
            (score) => score.group === group && score.month === currentMonth,
          );
          const ratedCount = groupScores.length;
          const unratedCount = students.length - ratedCount;
          const averageScore = calculateAverageScore(groupScores);

          return (
            <Card key={group} className="rounded-[24px] border-border/70 shadow-sm">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{group}</CardTitle>
                  </div>
                  <Badge variant="outline">{students.length} talaba</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Metric label="Talabalar soni" value={students.length} />
                  <Metric label="Baholanganlar" value={ratedCount} />
                  <Metric label="Baholanmaganlar" value={unratedCount} />
                  <Metric label="O'rtacha ball" value={averageScore ?? "—"} />
                </div>
                <Button
                  className="w-full sm:w-auto"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      localStorage.setItem(TEACHER_GROUP_FILTER_KEY, group);
                    }
                    navigate({ to: "/teacher/students" });
                  }}
                >
                  Talabalarni ko‘rish
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-foreground">{value}</div>
    </div>
  );
}
