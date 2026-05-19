import { createFileRoute, Link } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_app/tutor")({
  component: () => (
    <RequireRole role="tutor">
      <TutorDashboard />
    </RequireRole>
  ),
});

function TutorDashboard() {
  const { students } = useApp();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tyutor paneli</h1>
      <p className="text-muted-foreground text-sm">Ijtimoiy faollik, mas’uliyat va universitet hayoti bo‘yicha baholash (maks. 5 ball).</p>
      <div className="grid gap-4 md:grid-cols-3">
        {students.map((s) => (
          <Card key={s.id}>
            <CardHeader><CardTitle className="text-base">{s.fullName}</CardTitle></CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground mb-2">{s.group}</div>
              <div className="text-2xl font-bold">{s.scores.tutor} / 5</div>
              <Link to="/tutor/grades" className="text-sm text-primary hover:underline">Baho berish →</Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
