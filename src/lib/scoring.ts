import type { Scores, Student, ActivityRequest } from "./mock-data";

export const CATEGORY_LIMITS = {
  academic: { min: 0, max: 40 },
  attendance: { min: 0, max: 20 },
  assignment: { min: 0, max: 15 },
  activity: { min: 0, max: 10 },
  tutor: { min: 0, max: 5 },
  discipline: { min: 0, max: 10 },
  penalty: { min: -20, max: 0 },
  recovery: { min: 0, max: 10 },
  employment: { min: 0, max: 10 },
} as const;

export type Category = keyof typeof CATEGORY_LIMITS;

export const categoryLabels: Record<Category, string> = {
  academic: "Akademik",
  attendance: "Davomat",
  assignment: "Topshiriqlar",
  activity: "Faollik",
  tutor: "Tyutor",
  discipline: "Intizom",
  penalty: "Jarima",
  recovery: "Tiklash",
  employment: "Bandlik bonusi",
};

export function clampScoreByCategory(category: Category, value: number): number {
  const { min, max } = CATEGORY_LIMITS[category];
  return Math.max(min, Math.min(max, value));
}

export function calculateFinalScore(student: Student): number {
  const s = student.scores;
  return s.academic + s.attendance + s.assignment + s.activity + s.tutor +
    s.discipline + s.penalty + s.recovery + s.employment;
}

export function calculateActivityScore(approvedRequests: ActivityRequest[]): number {
  const sum = approvedRequests
    .filter((r) => r.status === "approved")
    .reduce((acc, r) => acc + (r.approvedPoint ?? 0), 0);
  return Math.min(sum, CATEGORY_LIMITS.activity.max);
}

export type RiskLevel = "high" | "medium" | "low";

export function getRiskLevel(finalScore: number): RiskLevel {
  if (finalScore < 40) return "high";
  if (finalScore < 80) return "medium";
  return "low";
}

export const riskLabels: Record<RiskLevel, string> = {
  high: "Yuqori",
  medium: "O‘rtacha",
  low: "Past",
};

export const GRANT_TARGET = 90;

export function getEligibility(finalScore: number): { eligible: boolean; needed: number; label: string } {
  if (finalScore >= GRANT_TARGET) return { eligible: true, needed: 0, label: "Grantga loyiq" };
  const needed = GRANT_TARGET - finalScore;
  return { eligible: false, needed, label: `Grant uchun yana ${needed} ball kerak` };
}

export function emptyScores(): Scores {
  return { academic: 0, attendance: 0, assignment: 0, activity: 0, tutor: 0, discipline: 0, penalty: 0, recovery: 0, employment: 0 };
}
