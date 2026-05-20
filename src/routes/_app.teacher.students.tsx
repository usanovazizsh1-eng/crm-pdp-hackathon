import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { RequireRole } from "@/components/RequireRole";
import { TeacherScoreDialog } from "@/components/teacher-score-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { TEACHER_GROUP_FILTER_KEY, type MonthlyScoreInput } from "@/lib/teacher-mock-data";
import {
  getCurrentMonthLabel,
  getLatestScoreForStudent,
  getScoreForStudentMonth,
  getTeacherStudentStatus,
} from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/students")({
  component: TeacherStudentsPage,
});

function TeacherStudentsPage() {
  return (
    <RequireRole role="teacher">
      <TeacherStudentsContent />
    </RequireRole>
  );
}

function TeacherStudentsContent() {
  const { currentUser, teacherStudents, teacherScores, saveMonthlyScore } = useApp();
  const currentMonth = getCurrentMonthLabel();
  const groups = currentUser?.assignedGroups ?? [];
  const [groupFilter, setGroupFilter] = useState<string>(() => {
    if (typeof window === "undefined") return "all";
    return localStorage.getItem(TEACHER_GROUP_FILTER_KEY) ?? "all";
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTitle, setDialogTitle] = useState("Baho qo'yish");
  const [dialogValues, setDialogValues] = useState<Partial<MonthlyScoreInput>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(TEACHER_GROUP_FILTER_KEY, groupFilter);
  }, [groupFilter]);

  const filteredStudents = useMemo(() => {
    if (groupFilter === "all") return teacherStudents;
    return teacherStudents.filter((student) => student.group === groupFilter);
  }, [groupFilter, teacherStudents]);

  const openCreateDialog = (studentId?: string, group?: string) => {
    setDialogTitle("Baho qo'yish");
    setDialogValues({
      group: group ?? "",
      studentId: studentId ?? "",
      month: currentMonth,
      comment: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (studentId: string) => {
    const latestScore = getLatestScoreForStudent(studentId, teacherScores);
    if (!latestScore) return;
    setDialogTitle("Bahoni tahrirlash");
    setDialogValues({
      group: latestScore.group,
      studentId: latestScore.studentId,
      month: latestScore.month,
      score: latestScore.score,
      comment: latestScore.comment,
    });
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              Talabalar monitoringi
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Talabalar ro'yxati</h1>
          </div>
          <div className="w-full max-w-xs">
            <Select value={groupFilter} onValueChange={setGroupFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Guruh bo'yicha filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha guruhlar</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Talabalar jadvali</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talaba ID</TableHead>
                <TableHead>F.I.Sh</TableHead>
                <TableHead>Guruh</TableHead>
                <TableHead>Oxirgi ball</TableHead>
                <TableHead>Oxirgi izoh</TableHead>
                <TableHead>Holat</TableHead>
                <TableHead>Amal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => {
                const latestScore = getLatestScoreForStudent(student.id, teacherScores);
                const currentMonthScore = getScoreForStudentMonth(student.id, currentMonth, teacherScores);
                const status = getTeacherStudentStatus(student.id, currentMonth, teacherScores);

                return (
                  <TableRow key={student.id}>
                    <TableCell>{student.studentId}</TableCell>
                    <TableCell className="font-medium">{student.fullName}</TableCell>
                    <TableCell>{student.group}</TableCell>
                    <TableCell>{latestScore?.score ?? "—"}</TableCell>
                    <TableCell>{latestScore?.comment || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => openCreateDialog(student.id, student.group)}
                        >
                          Baho qo‘yish
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!latestScore}
                          onClick={() =>
                            currentMonthScore
                              ? openEditDialog(student.id)
                              : latestScore
                                ? openEditDialog(student.id)
                                : null
                          }
                        >
                          Tahrirlash
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <TeacherScoreDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        groups={groups}
        students={teacherStudents}
        initialValues={dialogValues}
        title={dialogTitle}
        onSubmit={(values) => {
          saveMonthlyScore(values);
          toast.success("Baho muvaffaqiyatli saqlandi");
          setDialogOpen(false);
        }}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: "Baholangan" | "Baholanmagan" }) {
  return (
    <Badge
      variant={status === "Baholangan" ? "secondary" : "outline"}
      className={status === "Baholangan" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "text-amber-700"}
    >
      {status}
    </Badge>
  );
}
