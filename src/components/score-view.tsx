import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/lib/auth";
import { calculateFinalScore, getRiskLevel, getEligibility, categoryLabels, CATEGORY_LIMITS, riskLabels, type Category } from "@/lib/scoring";
import type { Student } from "@/lib/mock-data";

const RISK_CLASS = {
  high: "bg-red-100 text-red-800 hover:bg-red-100",
  medium: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  low: "bg-green-100 text-green-800 hover:bg-green-100",
} as const;

export function RiskBadge({ score }: { score: number }) {
  const r = getRiskLevel(score);
  return <Badge className={RISK_CLASS[r]}>{riskLabels[r]}</Badge>;
}

export function StudentScoreView({ student }: { student: Student }) {
  const final = calculateFinalScore(student);
  const elig = getEligibility(final);
  const cats: Category[] = ["academic", "attendance", "assignment", "activity", "tutor", "discipline", "penalty", "recovery", "employment"];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Umumiy ball</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold">{final}</div><div className="text-xs text-muted-foreground mt-1">100 dan</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Risk darajasi</CardTitle></CardHeader>
          <CardContent><RiskBadge score={final} /></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Grantga loyiqlik</CardTitle></CardHeader>
          <CardContent>
            <div className={`font-semibold ${elig.eligible ? "text-green-700" : "text-foreground"}`}>{elig.label}</div>
            <Progress value={Math.min(100, (final / 90) * 100)} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Ballar taqsimoti</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {cats.map((c) => {
            const v = student.scores[c];
            const { min, max } = CATEGORY_LIMITS[c];
            const range = max - min || 1;
            const pct = ((v - min) / range) * 100;
            return (
              <div key={c}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{categoryLabels[c]}</span>
                  <span className="font-medium tabular-nums">{v} / {max}</span>
                </div>
                <Progress value={Math.max(0, Math.min(100, pct))} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

export function useCurrentStudent(): Student | undefined {
  const { students, currentUser } = useApp();
  return students.find((s) => s.id === currentUser?.id);
}
