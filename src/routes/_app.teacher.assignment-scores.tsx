import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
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
import { monthOptions, type MonthlyScoreInput } from "@/lib/teacher-mock-data";
import { getCurrentMonthLabel, getScoreForStudentMonth, sortScoresByDateDesc } from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/assignment-scores")({
  component: TeacherAssignmentScoresPage,
});

type StatusFilter = "all" | "rated" | "unrated";

function TeacherAssignmentScoresPage() {
  return (
    <RequireRole role="teacher">
      <TeacherAssignmentScoresContent />
    </RequireRole>
  );
}

function TeacherAssignmentScoresContent() {
  const { currentUser, teacherStudents, teacherScores, saveMonthlyScore } = useApp();
  const groups = currentUser?.assignedGroups ?? [];
  const currentMonth = getCurrentMonthLabel();
  const [groupFilter, setGroupFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState(currentMonth);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogValues, setDialogValues] = useState<Partial<MonthlyScoreInput>>({});
  const [dialogTitle, setDialogTitle] = useState("Tahrirlash");

  const rows = useMemo(() => {
    if (monthFilter === "all") {
      return sortScoresByDateDesc(teacherScores)
        .filter((score) => groupFilter === "all" || score.group === groupFilter)
        .filter((score) => statusFilter !== "unrated")
        .map((score) => ({
          studentId: score.studentId,
          studentName: teacherStudents.find((student) => student.id === score.studentId)?.fullName ?? "Noma'lum talaba",
          group: score.group,
          month: score.month,
          score: score.score,
          comment: score.comment,
          createdAt: score.createdAt,
          status: "Baholangan" as const,
        }));
    }

    return teacherStudents
      .filter((student) => groupFilter === "all" || student.group === groupFilter)
      .map((student) => {
        const found = getScoreForStudentMonth(student.id, monthFilter, teacherScores);
        return {
          studentId: student.id,
          studentName: student.fullName,
          group: student.group,
          month: monthFilter,
          score: found?.score ?? null,
          comment: found?.comment ?? "",
          createdAt: found?.createdAt ?? "—",
          status: found ? ("Baholangan" as const) : ("Baholanmagan" as const),
        };
      })
      .filter((row) => {
        if (statusFilter === "all") return true;
        if (statusFilter === "rated") return row.status === "Baholangan";
        return row.status === "Baholanmagan";
      });
  }, [groupFilter, monthFilter, statusFilter, teacherScores, teacherStudents]);

  const openDialog = (values: Partial<MonthlyScoreInput>, mode: "create" | "edit") => {
    setDialogValues(values);
    setDialogTitle(mode === "edit" ? "Tahrirlash" : "Baho qo'yish");
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Topshiriqlar bo'limi
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Topshiriq baholari</h1>
      </section>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Filterlar</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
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

          <Select value={monthFilter} onValueChange={setMonthFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Oy bo'yicha filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha oylar</SelectItem>
              {monthOptions.map((month) => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
            <SelectTrigger>
              <SelectValue placeholder="Holat bo'yicha filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barchasi</SelectItem>
              <SelectItem value="rated">Baholangan</SelectItem>
              <SelectItem value="unrated">Baholanmagan</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Baholar jadvali</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talaba</TableHead>
                <TableHead>Guruh</TableHead>
                <TableHead>Oy</TableHead>
                <TableHead>Ball</TableHead>
                <TableHead>Izoh</TableHead>
                <TableHead>Sana</TableHead>
                <TableHead>Amal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow key={`${row.studentId}-${row.group}-${row.month}`}>
                    <TableCell className="font-medium">{row.studentName}</TableCell>
                    <TableCell>{row.group}</TableCell>
                    <TableCell>{row.month}</TableCell>
                    <TableCell>{row.score ?? "—"}</TableCell>
                    <TableCell>{row.comment || "—"}</TableCell>
                    <TableCell>{row.createdAt}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={row.status === "Baholangan" ? "outline" : "default"}
                        onClick={() =>
                          openDialog(
                            {
                              group: row.group,
                              studentId: row.studentId,
                              month: row.month,
                              score: row.score ?? undefined,
                              comment: row.comment,
                            },
                            row.status === "Baholangan" ? "edit" : "create",
                          )
                        }
                      >
                        {row.status === "Baholangan" ? "Tahrirlash" : "Baho qo‘yish"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    Hozircha baholar kiritilmagan
                  </TableCell>
                </TableRow>
              )}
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
