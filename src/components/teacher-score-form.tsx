import { useEffect, useMemo, useState } from "react";

import { monthOptions, type MonthlyScoreInput, type TeacherStudent } from "@/lib/teacher-mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface TeacherScoreFormProps {
  groups: string[];
  students: TeacherStudent[];
  initialValues?: Partial<MonthlyScoreInput>;
  submitLabel?: string;
  onSubmit: (values: MonthlyScoreInput) => void;
  onCancel?: () => void;
}

interface FormErrors {
  group?: string;
  studentId?: string;
  month?: string;
  score?: string;
}

const defaultValues: MonthlyScoreInput = {
  group: "",
  studentId: "",
  month: "",
  score: 0,
  comment: "",
};

export function TeacherScoreForm({
  groups,
  students,
  initialValues,
  submitLabel = "Saqlash",
  onSubmit,
  onCancel,
}: TeacherScoreFormProps) {
  const [values, setValues] = useState<MonthlyScoreInput>({
    ...defaultValues,
    ...initialValues,
    score: initialValues?.score ?? 0,
    comment: initialValues?.comment ?? "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setValues({
      ...defaultValues,
      ...initialValues,
      score: initialValues?.score ?? 0,
      comment: initialValues?.comment ?? "",
    });
    setErrors({});
  }, [initialValues]);

  const studentsInGroup = useMemo(
    () =>
      values.group
        ? students.filter((student) => student.group === values.group)
        : students,
    [students, values.group],
  );

  const handleSubmit = () => {
    const nextErrors: FormErrors = {};

    if (!values.group) nextErrors.group = "Guruhni tanlang";
    if (!values.studentId) nextErrors.studentId = "Talabani tanlang";
    if (!values.month) nextErrors.month = "Oyni tanlang";
    if (!values.score) nextErrors.score = "Ball kiriting";
    if (values.score < 1 || values.score > 15) {
      nextErrors.score = "Ball 1 dan 15 gacha bo'lishi kerak";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      ...values,
      comment: values.comment.trim(),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Guruh tanlash</Label>
          <Select
            value={values.group}
            onValueChange={(group) =>
              setValues((prev) => ({
                ...prev,
                group,
                studentId:
                  prev.studentId && students.some((item) => item.id === prev.studentId && item.group === group)
                    ? prev.studentId
                    : "",
              }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Guruhni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {groups.map((group) => (
                <SelectItem key={group} value={group}>
                  {group}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.group ? <p className="text-sm text-destructive">{errors.group}</p> : null}
        </div>

        <div className="space-y-2">
          <Label>Talaba tanlash</Label>
          <Select
            value={values.studentId}
            onValueChange={(studentId) => setValues((prev) => ({ ...prev, studentId }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Talabani tanlang" />
            </SelectTrigger>
            <SelectContent>
              {studentsInGroup.map((student) => (
                <SelectItem key={student.id} value={student.id}>
                  {student.fullName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.studentId ? <p className="text-sm text-destructive">{errors.studentId}</p> : null}
        </div>

        <div className="space-y-2">
          <Label>Oy tanlash</Label>
          <Select
            value={values.month}
            onValueChange={(month) => setValues((prev) => ({ ...prev, month }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Oyni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((month) => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.month ? <p className="text-sm text-destructive">{errors.month}</p> : null}
        </div>

        <div className="space-y-2">
          <Label>Ball kiritish</Label>
          <Input
            type="number"
            min={1}
            max={15}
            value={values.score || ""}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                score: Number(event.target.value),
              }))
            }
            placeholder="1 dan 15 gacha"
          />
          {errors.score ? <p className="text-sm text-destructive">{errors.score}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Izoh</Label>
        <Textarea
          placeholder="Ixtiyoriy izoh qoldiring"
          value={values.comment}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              comment: event.target.value,
            }))
          }
        />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Bekor qilish
        </Button>
        <Button type="button" onClick={handleSubmit}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
