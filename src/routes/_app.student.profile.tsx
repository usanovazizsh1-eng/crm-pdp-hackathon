import { createFileRoute } from "@tanstack/react-router";

import { RequireRole } from "@/components/RequireRole";
import { ScoreBreakdown, StudentProfileCard, StudentScoreSummary } from "@/components/score-view";
import { useApp } from "@/lib/auth";

export const Route = createFileRoute("/_app/student/profile")({
  component: StudentProfilePage,
});

function StudentProfilePage() {
  const { currentStudent } = useApp();

  return (
    <RequireRole role="student">
      {currentStudent ? (
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Profil</div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Talaba kabineti
            </h1>
          </div>

          <StudentScoreSummary student={currentStudent} />

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <StudentProfileCard student={currentStudent} />
            <ScoreBreakdown student={currentStudent} />
          </div>
        </div>
      ) : (
        <div className="rounded-[28px] border border-border/70 bg-card p-8 text-sm text-muted-foreground">
          Talaba ma'lumotlari topilmadi.
        </div>
      )}
    </RequireRole>
  );
}
