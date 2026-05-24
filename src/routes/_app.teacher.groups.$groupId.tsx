import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { RequireRole } from "@/components/RequireRole";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { calculateFinalScore } from "@/lib/scoring";

export const Route = createFileRoute("/_app/teacher/groups/$groupId")({
  component: TeacherGroupStudentsPage,
});

function TeacherGroupStudentsPage() {
  const { groupId } = Route.useParams();
  const { teacherGroups, students, saveMonthlyScore } = useApp();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [score, setScore] = useState("");
  const [saving, setSaving] = useState(false);

  const studentsInGroup = useMemo(
    () => students.filter((student) => student.group === groupId),
    [groupId, students],
  );
  const selectedStudent = studentsInGroup.find((student) => student.id === selectedStudentId) ?? null;
  const hasAccess = teacherGroups.includes(groupId);

  const onSave = () => {
    if (!selectedStudent) return;

    const numericScore = Number(score);
    if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 15) {
      toast.error("Assignment bali 0 dan 15 gacha bo'lishi kerak");
      return;
    }

    setSaving(true);
    const result = saveMonthlyScore({
      studentId: selectedStudent.id,
      score: numericScore,
    });

    setSaving(false);

    if (!result.ok) {
      toast.error(result.error ?? "Ball saqlanmadi");
      return;
    }

    toast.success("Assignment bali saqlandi");
    setSelectedStudentId(null);
    setScore("");
  };

  return (
    <RequireRole role="teacher">
      {hasAccess ? (
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
              Guruh talabalari
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{groupId}</h1>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-border/70 bg-card/95 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Talaba F.I.O</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Umumiy ball</TableHead>
                  <TableHead className="text-right">Amal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsInGroup.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.fullName}</TableCell>
                    <TableCell>{student.studentId}</TableCell>
                    <TableCell>{student.scores.assignment} / 15</TableCell>
                    <TableCell>{calculateFinalScore(student)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          if (student.scores.assignment >= 15) {
                            toast.error(
                              "Assignment bo'yicha limitga erishilgan. Qayta ball berib bo'lmaydi.",
                            );
                            return;
                          }

                          setSelectedStudentId(student.id);
                          setScore(String(student.scores.assignment));
                        }}
                      >
                        Baho kiritish
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Dialog
            open={Boolean(selectedStudent)}
            onOpenChange={(open) => {
              if (!open) {
                setSelectedStudentId(null);
                setScore("");
              }
            }}
          >
            <DialogContent className="max-w-lg rounded-[28px] border-border/70">
              <DialogHeader>
                <DialogTitle>Baho kiritish</DialogTitle>
                <DialogDescription>
                  {selectedStudent?.fullName} uchun assignment balini yangilang.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="assignment-score">Assignment bali</Label>
                  <Input
                    id="assignment-score"
                    type="number"
                    min={0}
                    max={15}
                    value={score}
                    onChange={(event) => setScore(event.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setSelectedStudentId(null)}>
                    Bekor qilish
                  </Button>
                  <Button type="button" disabled={saving} onClick={onSave}>
                    {saving ? "Saqlanmoqda..." : "Saqlash"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      ) : (
        <div className="rounded-[28px] border border-border/70 bg-card p-8 text-sm text-muted-foreground">
          Sizda ushbu guruhga kirish huquqi yo'q.
        </div>
      )}
    </RequireRole>
  );
}
