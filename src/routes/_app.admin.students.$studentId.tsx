import { createFileRoute } from "@tanstack/react-router";

import { AdminStudentReviewPanel } from "@/components/admin-student-review-panel";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";

export const Route = createFileRoute("/_app/admin/students/$studentId")({
  component: AdminStudentDetailPage,
});

function AdminStudentDetailPage() {
  const { studentId } = Route.useParams();
  const { students } = useApp();
  const student = students.find((item) => item.id === studentId);

  return (
    <RequireRole role="admin">
      {student ? (
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
              Talaba tafsiloti
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              {student.fullName}
            </h1>
          </div>

          <AdminStudentReviewPanel student={student} />
        </div>
      ) : (
        <div className="rounded-[20px] border border-border/70 bg-card p-8 text-sm text-muted-foreground">
          Talaba topilmadi.
        </div>
      )}
    </RequireRole>
  );
}
