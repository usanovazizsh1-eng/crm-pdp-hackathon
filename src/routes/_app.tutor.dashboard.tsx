import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { RequireRole } from "@/components/RequireRole";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/auth";
import { calculateFinalScore } from "@/lib/scoring";

export const Route = createFileRoute("/_app/tutor/dashboard")({
  component: TutorDashboardPage,
});

type TutorFormState = {
  academicSupport: string;
  attendanceSupport: string;
  disciplineSupport: string;
  socialActivity: string;
  responsibility: string;
  comment: string;
};

type TutorFieldKey =
  | "academicSupport"
  | "attendanceSupport"
  | "disciplineSupport"
  | "socialActivity"
  | "responsibility";

const defaultFormState: TutorFormState = {
  academicSupport: "",
  attendanceSupport: "",
  disciplineSupport: "",
  socialActivity: "",
  responsibility: "",
  comment: "",
};

function parseTutorScore(value: string) {
  return value === "" ? 0 : Number(value);
}

const tutorFieldKeys: TutorFieldKey[] = [
  "academicSupport",
  "attendanceSupport",
  "disciplineSupport",
  "socialActivity",
  "responsibility",
];

function TutorDashboardPage() {
  const { tutorStudents, tutorEvaluations, saveTutorEvaluation } = useApp();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [formState, setFormState] = useState<TutorFormState>(defaultFormState);
  const [saving, setSaving] = useState(false);

  const selectedStudent = tutorStudents.find((student) => student.id === selectedStudentId) ?? null;
  const selectedEvaluation =
    tutorEvaluations.find((evaluation) => evaluation.studentId === selectedStudentId) ?? null;
  const groupOptions = useMemo(
    () => Array.from(new Set(tutorStudents.map((student) => student.group))).sort(),
    [tutorStudents],
  );
  const filteredStudents = useMemo(
    () =>
      selectedGroup === "all"
        ? tutorStudents
        : tutorStudents.filter((student) => student.group === selectedGroup),
    [selectedGroup, tutorStudents],
  );
  const total = useMemo(
    () =>
      parseTutorScore(formState.academicSupport) +
      parseTutorScore(formState.attendanceSupport) +
      parseTutorScore(formState.disciplineSupport) +
      parseTutorScore(formState.socialActivity) +
      parseTutorScore(formState.responsibility),
    [formState],
  );
  const lockedFields = useMemo<Record<TutorFieldKey, boolean>>(
    () => ({
      academicSupport: selectedEvaluation?.areas.academicSupport === 1,
      attendanceSupport: selectedEvaluation?.areas.attendanceSupport === 1,
      disciplineSupport: selectedEvaluation?.areas.disciplineSupport === 1,
      socialActivity: selectedEvaluation?.areas.socialActivity === 1,
      responsibility: selectedEvaluation?.areas.responsibility === 1,
    }),
    [selectedEvaluation],
  );
  const allFieldsLocked = tutorFieldKeys.every((field) => lockedFields[field]);

  useEffect(() => {
    if (!selectedStudentId) {
      setFormState(defaultFormState);
      return;
    }

    if (!selectedEvaluation) {
      setFormState(defaultFormState);
      return;
    }

    setFormState({
      academicSupport: selectedEvaluation.areas.academicSupport === 1 ? "1" : "",
      attendanceSupport: selectedEvaluation.areas.attendanceSupport === 1 ? "1" : "",
      disciplineSupport: selectedEvaluation.areas.disciplineSupport === 1 ? "1" : "",
      socialActivity: selectedEvaluation.areas.socialActivity === 1 ? "1" : "",
      responsibility: selectedEvaluation.areas.responsibility === 1 ? "1" : "",
      comment: selectedEvaluation.comment,
    });
  }, [selectedEvaluation, selectedStudentId]);

  const onSave = () => {
    if (!selectedStudent) return;
    const areas = {
      academicSupport: formState.academicSupport === "1" ? 1 : null,
      attendanceSupport: formState.attendanceSupport === "1" ? 1 : null,
      disciplineSupport: formState.disciplineSupport === "1" ? 1 : null,
      socialActivity: formState.socialActivity === "1" ? 1 : null,
      responsibility: formState.responsibility === "1" ? 1 : null,
    };
    const values = Object.values(areas);

    if (values.some((score) => score !== null && score !== 1)) {
      toast.error("Har bir mezon uchun 1 kiriting yoki bo'sh qoldiring");
      return;
    }

    if (total > 5) {
      toast.error("5 mezon bo'yicha jami ball 5 dan oshmasligi kerak");
      return;
    }

    const hasNewScore = tutorFieldKeys.some((field) => !lockedFields[field] && areas[field] === 1);
    const trimmedComment = formState.comment.trim();
    const commentChanged = selectedEvaluation
      ? selectedEvaluation.comment !== trimmedComment
      : trimmedComment.length > 0;

    if (!selectedEvaluation && !hasNewScore) {
      toast.error("Kamida bitta mezon uchun 1 kiriting");
      return;
    }

    if (selectedEvaluation && !hasNewScore && !commentChanged) {
      if (allFieldsLocked) {
        toast.error("Tyutor mezonlari bo'yicha limitga erishilgan. Qayta ball berib bo'lmaydi.");
        return;
      }

      toast.message("O'zgarish topilmadi");
      return;
    }

    setSaving(true);
    const result = saveTutorEvaluation({
      studentId: selectedStudent.id,
      comment: trimmedComment,
      areas,
    });
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error ?? "Baholash saqlanmadi");
      return;
    }

    toast.success("Tyutor bahosi saqlandi");
  };

  const openDialog = (studentId: string) => {
    setSelectedStudentId(studentId);
    setFormState(defaultFormState);
  };

  const closeDialog = () => {
    setSelectedStudentId(null);
    setFormState(defaultFormState);
  };

  return (
    <RequireRole role="tutor">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Tyutor paneli
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Boshqaruv paneli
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

        <Card className="rounded-[28px] border-border/70 bg-card/95 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Talaba F.I.O</TableHead>
                  <TableHead>Guruh</TableHead>
                  <TableHead>Tyutor bali</TableHead>
                  <TableHead>Umumiy ball</TableHead>
                  <TableHead className="text-right">Amal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length ? (
                  filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.fullName}</TableCell>
                      <TableCell>{student.group}</TableCell>
                      <TableCell>{student.scores.tutor} / 5</TableCell>
                      <TableCell>{calculateFinalScore(student)}</TableCell>
                      <TableCell className="text-right">
                        <Button type="button" variant="outline" onClick={() => openDialog(student.id)}>
                          {tutorFieldKeys.every(
                            (field) =>
                              tutorEvaluations.find((evaluation) => evaluation.studentId === student.id)?.areas[field] === 1,
                          )
                            ? "Ko'rish"
                            : "Baholash"}
                        </Button>
                      </TableCell>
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
          </CardContent>
        </Card>

        <Dialog
          open={Boolean(selectedStudent)}
          onOpenChange={(open) => {
            if (!open) closeDialog();
          }}
        >
          <DialogContent className="max-w-3xl rounded-[28px] border-border/70">
            <DialogHeader>
              <DialogTitle>Talabani baholash</DialogTitle>
              <DialogDescription>
                {selectedStudent?.fullName} uchun 5 mezon bo'yicha baho kiriting.
                {allFieldsLocked ? " Barcha berilgan ballar saqlangan." : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-5 md:grid-cols-2">
              <TutorScoreInput
                label="Akademik ko'mak"
                value={formState.academicSupport}
                disabled={lockedFields.academicSupport}
                onChange={(value) => setFormState((prev) => ({ ...prev, academicSupport: value }))}
              />
              <TutorScoreInput
                label="Davomat nazorati"
                value={formState.attendanceSupport}
                disabled={lockedFields.attendanceSupport}
                onChange={(value) => setFormState((prev) => ({ ...prev, attendanceSupport: value }))}
              />
              <TutorScoreInput
                label="Intizomiy nazorat"
                value={formState.disciplineSupport}
                disabled={lockedFields.disciplineSupport}
                onChange={(value) => setFormState((prev) => ({ ...prev, disciplineSupport: value }))}
              />
              <TutorScoreInput
                label="Ijtimoiy faollik"
                value={formState.socialActivity}
                disabled={lockedFields.socialActivity}
                onChange={(value) => setFormState((prev) => ({ ...prev, socialActivity: value }))}
              />
              <TutorScoreInput
                label="Mas'uliyat"
                value={formState.responsibility}
                disabled={lockedFields.responsibility}
                onChange={(value) => setFormState((prev) => ({ ...prev, responsibility: value }))}
              />
              <div className="rounded-[22px] border border-border/60 bg-muted/20 p-4">
                <div className="text-sm text-muted-foreground">Jami ball</div>
                <div className="mt-2 text-4xl font-semibold text-foreground">{total} / 5</div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tutor-comment">Izoh</Label>
              <Textarea
                id="tutor-comment"
                value={formState.comment}
                onChange={(event) => setFormState((prev) => ({ ...prev, comment: event.target.value }))}
                placeholder="Ixtiyoriy izoh qoldiring"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeDialog}>
                {allFieldsLocked ? "Yopish" : "Bekor qilish"}
              </Button>
              <Button type="button" disabled={saving} onClick={onSave}>
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </RequireRole>
  );
}

function TutorScoreInput({
  label,
  value,
  disabled = false,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="number"
        min={0}
        max={1}
        step={1}
        placeholder=""
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
