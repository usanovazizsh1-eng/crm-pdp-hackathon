import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { RequireRole } from "@/components/RequireRole";
import { TeacherScoreForm } from "@/components/teacher-score-form";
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
import { type MonthlyScoreInput } from "@/lib/teacher-mock-data";
import { getCurrentMonthLabel, sortScoresByDateDesc } from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/monthly-scores")({
  component: TeacherMonthlyScoresPage,
});

function TeacherMonthlyScoresPage() {
  return (
    <RequireRole role="teacher">
      <TeacherMonthlyScoresContent />
    </RequireRole>
  );
}

function TeacherMonthlyScoresContent() {
  const { currentUser, teacherStudents, teacherScores, saveMonthlyScore } = useApp();
  const groups = currentUser?.assignedGroups ?? [];
  const currentMonth = getCurrentMonthLabel();
  const [formValues, setFormValues] = useState<Partial<MonthlyScoreInput>>({
    month: currentMonth,
  });
  const recentScores = useMemo(() => sortScoresByDateDesc(teacherScores).slice(0, 6), [teacherScores]);
  const studentMap = Object.fromEntries(teacherStudents.map((student) => [student.id, student]));

  const resetForm = () => {
    setFormValues({ month: currentMonth });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Asosiy MVP funksiya
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Oylik baho kiritish</h1>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="rounded-[24px] border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Baho kiritish formasi</CardTitle>
          </CardHeader>
          <CardContent>
            <TeacherScoreForm
              groups={groups}
              students={teacherStudents}
              initialValues={formValues}
              onSubmit={(values) => {
                saveMonthlyScore(values);
                toast.success("Baho muvaffaqiyatli saqlandi");
                resetForm();
              }}
              onCancel={resetForm}
            />
          </CardContent>
        </Card>

        <Card className="rounded-[24px] border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Qoidalar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              Ball faqat 1 dan 15 gacha bo'lishi mumkin.
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              O'qituvchi faqat o'ziga biriktirilgan guruh talabalarini baholaydi.
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              Yakuniy grant reytingi va umumiy ballar bu bo'limda o'zgartirilmaydi.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>So'nggi saqlangan baholar</CardTitle>
        </CardHeader>
        <CardContent>
          {recentScores.length ? (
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
                {recentScores.map((score) => (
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
