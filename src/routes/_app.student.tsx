import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { StudentScoreView, useCurrentStudent } from "@/components/score-view";

export const Route = createFileRoute("/_app/student")({
  component: () => (
    <RequireRole role="student">
      <StudentDashboard />
    </RequireRole>
  ),
});

function StudentDashboard() {
  const student = useCurrentStudent();
  if (!student) return <div>Talaba ma'lumotlari topilmadi.</div>;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mening grant holatim</h1>
        <p className="text-muted-foreground text-sm">{student.fullName} • {student.group}</p>
      </div>
      <StudentScoreView student={student} />
    </div>
  );
}
