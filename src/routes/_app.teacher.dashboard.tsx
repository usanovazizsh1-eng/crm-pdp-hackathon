import { createFileRoute } from "@tanstack/react-router";

import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { getCurrentMonthLabel, sortScoresByDateDesc } from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/dashboard")({
  component: TeacherDashboardPage,
});

function TeacherDashboardPage() {
  return (
    <RequireRole role="teacher">
      <TeacherDashboardContent />
    </RequireRole>
  );
}

function TeacherDashboardContent() {
  const { currentUser, teacherStudents, teacherScores } = useApp();
  const currentMonth = getCurrentMonthLabel();
  const ratedStudentIds = new Set(
    teacherScores
      .filter((score) => score.month === currentMonth)
      .map((score) => score.studentId),
  );
  const latestScores = sortScoresByDateDesc(teacherScores).slice(0, 5);
  const studentMap = Object.fromEntries(teacherStudents.map((student) => [student.id, student]));

  const cards = [
    { title: "Mening guruhlarim", value: currentUser?.assignedGroups?.length ?? 0 },
    { title: "Jami talabalar", value: teacherStudents.length },
    { title: "Bu oy baholanganlar", value: ratedStudentIds.size },
    { title: "Baholanmagan talabalar", value: teacherStudents.length - ratedStudentIds.size },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card shadow-sm">
        <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              O'qituvchi paneli
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Boshqaruv paneli</h1>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Joriy oy: <span className="font-medium text-foreground">{currentMonth}</span>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
            <Card key={card.title} className="rounded-[24px] border-border/70 shadow-sm">
              <CardHeader className="pb-3">
              <CardTitle className="text-3xl">{card.value}</CardTitle>
              </CardHeader>
            </Card>
        ))}
      </div>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Oxirgi kiritilgan baholar</CardTitle>
        </CardHeader>
        <CardContent>
          {latestScores.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Talaba</TableHead>
                  <TableHead>Guruh</TableHead>
                  <TableHead>Oy</TableHead>
                  <TableHead>Ball</TableHead>
                  <TableHead>Izoh</TableHead>
                  <TableHead>Sana</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {latestScores.map((score) => (
                  <TableRow key={score.id}>
                    <TableCell>{studentMap[score.studentId]?.fullName ?? "Noma'lum talaba"}</TableCell>
                    <TableCell>{score.group}</TableCell>
                    <TableCell>{score.month}</TableCell>
                    <TableCell>{score.score}</TableCell>
                    <TableCell>{score.comment || "—"}</TableCell>
                    <TableCell>{score.createdAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/80 bg-muted/25 px-4 py-8 text-sm text-muted-foreground">
              Hozircha baholar kiritilmagan
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
