import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateFinalScore, getRiskLevel, getEligibility } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin")({
  component: () => (
    <RequireRole role="admin">
      <AdminDashboard />
    </RequireRole>
  ),
});

function AdminDashboard() {
  const { students, requests } = useApp();
  const finals = students.map(calculateFinalScore);
  const high = finals.filter((f) => getRiskLevel(f) === "high").length;
  const med = finals.filter((f) => getRiskLevel(f) === "medium").length;
  const low = finals.filter((f) => getRiskLevel(f) === "low").length;
  const eligible = finals.filter((f) => getEligibility(f).eligible).length;
  const pending = requests.filter((r) => r.status === "pending").length;
  const avg = finals.length ? (finals.reduce((a, b) => a + b, 0) / finals.length).toFixed(1) : "0";

  const cards = [
    { t: "Jami talabalar", v: students.length },
    { t: "Yuqori riskdagi", v: high, c: "text-red-700" },
    { t: "O‘rtacha riskdagi", v: med, c: "text-yellow-700" },
    { t: "Past riskdagi", v: low, c: "text-green-700" },
    { t: "Kutilayotgan arizalar", v: pending },
    { t: "Grantga loyiq", v: eligible, c: "text-green-700" },
    { t: "O‘rtacha ball", v: avg },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Boshqaruv paneli</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.t}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{c.t}</CardTitle></CardHeader>
            <CardContent><div className={`text-3xl font-bold ${c.c ?? ""}`}>{c.v}</div></CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
