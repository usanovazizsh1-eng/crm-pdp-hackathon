import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { ScoreBreakdown, StudentProfileCard, StudentScoreSummary } from "@/components/score-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/auth";
import type { Student } from "@/lib/mock-data";

interface AdminReviewDraft {
  discipline: string;
  penalty: string;
  penaltyDescription: string;
  recovery: string;
  recoveryDescription: string;
  employment: string;
  employmentDescription: string;
}

function parsePositiveNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function getRecoveryLimit(penalty: number) {
  return penalty > 0 ? Math.min(10, penalty / 2) : 0;
}

function formatLimit(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function AdminStudentReviewPanel({ student }: { student: Student }) {
  const { saveAdminStudentReview } = useApp();

  const initialDraft = useMemo<AdminReviewDraft>(
    () => ({
      discipline: String(student.scores.discipline),
      penalty: String(Math.abs(student.scores.penalty)),
      penaltyDescription: student.adminNotes.penalty,
      recovery: String(student.scores.recovery),
      recoveryDescription: student.adminNotes.recovery,
      employment: String(student.scores.employment),
      employmentDescription: student.adminNotes.employment,
    }),
    [student],
  );

  const [draft, setDraft] = useState<AdminReviewDraft>(initialDraft);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(initialDraft);
  }, [initialDraft]);

  const penaltyValue = parsePositiveNumber(draft.penalty);
  const recoveryLimit = getRecoveryLimit(penaltyValue);
  const recoveryDisabled = recoveryLimit === 0;

  const updateDraft = (field: keyof AdminReviewDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const updatePenalty = (value: string) => {
    setDraft((prev) => {
      const nextPenalty = parsePositiveNumber(value);
      const nextRecoveryLimit = getRecoveryLimit(nextPenalty);
      const currentRecovery = parsePositiveNumber(prev.recovery);

      return {
        ...prev,
        penalty: value,
        recovery:
          nextRecoveryLimit === 0
            ? "0"
            : String(Math.min(currentRecovery, nextRecoveryLimit)),
        recoveryDescription: nextRecoveryLimit === 0 ? "" : prev.recoveryDescription,
      };
    });
  };

  const onSave = () => {
    const discipline = Number(draft.discipline);
    const penalty = Number(draft.penalty);
    const recovery = Number(draft.recovery);
    const employment = Number(draft.employment);

    if (!Number.isFinite(discipline)) {
      toast.error("Intizom uchun son kiriting");
      return;
    }

    if (!Number.isFinite(penalty)) {
      toast.error("Jarima uchun son kiriting");
      return;
    }

    if (!Number.isFinite(recovery)) {
      toast.error("Qayta tiklash uchun son kiriting");
      return;
    }

    if (!Number.isFinite(employment)) {
      toast.error("Bandlik uchun son kiriting");
      return;
    }

    setSaving(true);
    const result = saveAdminStudentReview({
      studentId: student.id,
      discipline,
      penalty,
      penaltyDescription: draft.penaltyDescription,
      recovery,
      recoveryDescription: draft.recoveryDescription,
      employment,
      employmentDescription: draft.employmentDescription,
    });
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error ?? "Ma'lumot saqlanmadi");
      return;
    }

    if (!result.changed) {
      toast.message("O'zgarish topilmadi");
      return;
    }

    toast.success("Talaba bo'yicha baholash yangilandi");
  };

  return (
    <div className="space-y-6">
      <StudentScoreSummary student={student} />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <StudentProfileCard student={student} />
        <ScoreBreakdown student={student} />
      </div>

      <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Admin baholash formasi</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Jarima musbat ko'rinishda kiritiladi, tizim uni yakuniy ballda avtomatik ayiradi.
            </p>
          </div>
          <Button type="button" onClick={onSave} disabled={saving}>
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`discipline-score-${student.id}`}>Intizom bali</Label>
            <Input
              id={`discipline-score-${student.id}`}
              type="number"
              min={0}
              max={10}
              step="0.1"
              value={draft.discipline}
              onChange={(event) => updateDraft("discipline", event.target.value)}
            />
            <p className="text-xs text-muted-foreground">Maksimum 10 ball.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`employment-score-${student.id}`}>Bandlik bali</Label>
            <Input
              id={`employment-score-${student.id}`}
              type="number"
              min={0}
              max={10}
              step="0.1"
              value={draft.employment}
              onChange={(event) => updateDraft("employment", event.target.value)}
            />
            <p className="text-xs text-muted-foreground">Maksimum 10 ball.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`penalty-score-${student.id}`}>Jarima bali</Label>
            <Input
              id={`penalty-score-${student.id}`}
              type="number"
              min={0}
              max={20}
              step="0.1"
              value={draft.penalty}
              onChange={(event) => updatePenalty(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">Maksimum 20 ball.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`recovery-score-${student.id}`}>Qayta tiklash bali</Label>
            <Input
              id={`recovery-score-${student.id}`}
              type="number"
              min={0}
              max={recoveryLimit}
              step="0.1"
              value={draft.recovery}
              disabled={recoveryDisabled}
              onChange={(event) => updateDraft("recovery", event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {recoveryDisabled
                ? "Jarima bo'lmasa qayta tiklash yopiq bo'ladi."
                : `Maksimum ${formatLimit(recoveryLimit)} ball (jarimaning 50%).`}
            </p>
          </div>

          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor={`penalty-description-${student.id}`}>Jarima tavsifi</Label>
            <Textarea
              id={`penalty-description-${student.id}`}
              value={draft.penaltyDescription}
              onChange={(event) => updateDraft("penaltyDescription", event.target.value)}
              placeholder="Jarima qo'llash sababi"
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor={`recovery-description-${student.id}`}>Qayta tiklash tavsifi</Label>
            <Textarea
              id={`recovery-description-${student.id}`}
              value={draft.recoveryDescription}
              disabled={recoveryDisabled}
              onChange={(event) => updateDraft("recoveryDescription", event.target.value)}
              placeholder="Qaysi asos bilan qayta tiklash berildi"
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor={`employment-description-${student.id}`}>Bandlik tavsifi</Label>
            <Textarea
              id={`employment-description-${student.id}`}
              value={draft.employmentDescription}
              onChange={(event) => updateDraft("employmentDescription", event.target.value)}
              placeholder="Bandlik bo'yicha izoh"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
