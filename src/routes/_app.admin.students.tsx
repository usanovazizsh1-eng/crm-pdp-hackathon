import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AdminStudentReviewPanel } from "@/components/admin-student-review-panel";
import { RequireRole } from "@/components/RequireRole";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { calculateFinalScore } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin/students")({
  component: AdminStudentsPage,
});

function AdminStudentsPage() {
  const { students } = useApp();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState("all");

  const selectedStudent = students.find((student) => student.id === selectedStudentId) ?? null;
  const groupOptions = useMemo(
    () => Array.from(new Set(students.map((student) => student.group))).sort(),
    [students],
  );
  const filteredStudents = useMemo(
    () =>
      selectedGroup === "all"
        ? students
        : students.filter((student) => student.group === selectedGroup),
    [selectedGroup, students],
  );

  const openStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
  };

  const closeStudent = () => {
    setSelectedStudentId(null);
  };

  return (
    <RequireRole role="admin">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Talabalar
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Umumiy talabalar ro'yxati
          </h1>
        </div>

        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2">
            <Label>Guruh bo'yicha filter</Label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger className="h-11 bg-background">
                <SelectValue placeholder="Guruhni tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha guruhlar</SelectItem>
                {groupOptions.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-hidden rounded-[18px] border border-border/70 bg-card/95 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talaba F.I.O</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Guruh</TableHead>
                <TableHead>Telefon</TableHead>
                <TableHead>Umumiy ball</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length ? (
                filteredStudents.map((student) => (
                  <TableRow
                    key={student.id}
                    role="button"
                    tabIndex={0}
                    className="group cursor-pointer hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    onClick={() => openStudent(student.id)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      openStudent(student.id);
                    }}
                  >
                    <TableCell className="font-medium text-foreground underline-offset-4 group-hover:underline">
                      {student.fullName}
                    </TableCell>
                    <TableCell>{student.studentId}</TableCell>
                    <TableCell>{student.group}</TableCell>
                    <TableCell>{student.phone}</TableCell>
                    <TableCell>{calculateFinalScore(student)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    Tanlangan guruh bo'yicha talabalar topilmadi.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <Dialog open={Boolean(selectedStudent)} onOpenChange={(open) => !open && closeStudent()}>
          <DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto rounded-[22px] border-border/70 p-0">
            {selectedStudent ? (
              <>
                <DialogHeader className="border-b border-border/70 px-6 py-5">
                  <DialogTitle>{selectedStudent.fullName}</DialogTitle>
                  <DialogDescription>
                    {selectedStudent.group} · {selectedStudent.studentId}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 px-6 py-6">
                  <AdminStudentReviewPanel student={selectedStudent} />
                </div>
              </>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </RequireRole>
  );
}
