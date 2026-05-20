import type { MonthlyScoreInput, TeacherStudent } from "@/lib/teacher-mock-data";
import { TeacherScoreForm } from "@/components/teacher-score-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function TeacherScoreDialog({
  open,
  onOpenChange,
  groups,
  students,
  initialValues,
  title,
  description,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  groups: string[];
  students: TeacherStudent[];
  initialValues?: Partial<MonthlyScoreInput>;
  title: string;
  onSubmit: (values: MonthlyScoreInput) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl rounded-3xl p-0">
        <DialogHeader className="border-b border-border/70 px-6 py-5">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="px-6 py-5">
          <TeacherScoreForm
            groups={groups}
            students={students}
            initialValues={initialValues}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
