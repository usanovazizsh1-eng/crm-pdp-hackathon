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
import { sortScoresByDateDesc } from "@/lib/teacher-utils";

export const Route = createFileRoute("/_app/teacher/comments")({
  component: TeacherCommentsPage,
});

function TeacherCommentsPage() {
  return (
    <RequireRole role="teacher">
      <TeacherCommentsContent />
    </RequireRole>
  );
}

function TeacherCommentsContent() {
  const { teacherStudents, teacherScores } = useApp();
  const comments = sortScoresByDateDesc(teacherScores).filter((score) => score.comment.trim());
  const studentMap = Object.fromEntries(teacherStudents.map((student) => [student.id, student]));

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Izohlar jurnali
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Izohlar</h1>
      </section>

      <Card className="rounded-[24px] border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Izohlar jadvali</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talaba</TableHead>
                <TableHead>Guruh</TableHead>
                <TableHead>Oy</TableHead>
                <TableHead>Izoh</TableHead>
                <TableHead>Sana</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comments.length ? (
                comments.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {studentMap[item.studentId]?.fullName ?? "Noma'lum talaba"}
                    </TableCell>
                    <TableCell>{item.group}</TableCell>
                    <TableCell>{item.month}</TableCell>
                    <TableCell>{item.comment}</TableCell>
                    <TableCell>{item.createdAt}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                    Hozircha baholar kiritilmagan
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
