import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/lib/mock-data";
import {
  CATEGORY_LIMITS,
  SCORE_CATEGORIES,
  categoryLabels,
  calculateFinalScore,
  getEligibility,
  getRiskLevel,
  riskLabels,
  type Category,
} from "@/lib/scoring";
import { cn } from "@/lib/utils";

const RISK_BADGE_STYLES = {
  high: "border-red-200 bg-red-50 text-red-700",
  medium: "border-amber-200 bg-amber-50 text-amber-700",
  low: "border-emerald-200 bg-emerald-50 text-emerald-700",
} as const;

export function RiskBadge({ score, className }: { score: number; className?: string }) {
  const risk = getRiskLevel(score);
  return (
    <Badge className={cn("border font-medium shadow-none", RISK_BADGE_STYLES[risk], className)}>
      {riskLabels[risk]}
    </Badge>
  );
}

export function StudentProfileCard({ student }: { student: Student }) {
  return (
    <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
      <CardHeader>
        <CardTitle>Talaba profili</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <ProfileItem label="F.I.O" value={student.fullName} />
        <ProfileItem label="ID" value={student.studentId} />
        <ProfileItem label="Guruh" value={student.group} />
        <ProfileItem label="Telefon" value={student.phone} />
      </CardContent>
    </Card>
  );
}

export function StudentScoreSummary({ student }: { student: Student }) {
  const finalScore = calculateFinalScore(student);
  const eligibility = getEligibility(finalScore);

  return (
    <Card className="rounded-[20px] border-border/70 bg-slate-950 text-white shadow-xl">
      <CardContent className="grid gap-6 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-8">
        <div>
          <div className="text-sm uppercase tracking-[0.22em] text-slate-400">Umumiy ball</div>
          <div className="mt-4 text-6xl font-semibold leading-none">{finalScore}</div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <RiskBadge score={finalScore} className="bg-white/10 text-white border-white/15" />
            <span
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium",
                eligibility.eligible ? "bg-emerald-500/15 text-emerald-200" : "bg-white/10 text-slate-100",
              )}
            >
              {eligibility.label}
            </span>
          </div>
        </div>
        <div className="rounded-[16px] border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-300">Grant mezoni</div>
          <Progress value={Math.min(100, (finalScore / 90) * 100)} className="mt-4" />
          <div className="mt-4 text-sm text-slate-300">
            90 ball va undan yuqori natija grantga loyiq hisoblanadi.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ScoreBreakdown({ student }: { student: Student }) {
  return (
    <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
      <CardHeader>
        <CardTitle>Ballar taqsimoti</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {SCORE_CATEGORIES.map((category) => (
          <ScoreProgressRow key={category} student={student} category={category} />
        ))}
      </CardContent>
    </Card>
  );
}

function ScoreProgressRow({
  student,
  category,
}: {
  student: Student;
  category: Category;
}) {
  const value = student.scores[category];
  const limits = CATEGORY_LIMITS[category];
  const range = limits.max - limits.min || 1;
  const normalizedValue = ((value - limits.min) / range) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-foreground">{categoryLabels[category]}</span>
        <span className="tabular-nums text-muted-foreground">
          {value} / {limits.max}
        </span>
      </div>
      <Progress value={Math.max(0, Math.min(100, normalizedValue))} />
    </div>
  );
}

function ProfileItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/25 p-4">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-2 text-base font-semibold text-foreground">{value}</div>
    </div>
  );
}
