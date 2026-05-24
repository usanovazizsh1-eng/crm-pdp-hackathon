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
};

export const SCORE_CATEGORIES = [
  "academic",
  "attendance",
  "assignment",
  "activity",
  "tutor",
  "discipline",
  "penalty",
  "recovery",
  "employment",
];

export const categoryLabels = {
  academic: "Akademik",
  attendance: "Davomat",
  assignment: "Topshiriq",
  activity: "Faollik",
  tutor: "Tyutor",
  discipline: "Intizom",
  penalty: "Jarima",
  recovery: "Qayta tiklash",
  employment: "Bandlik",
};

export const riskLabels = {
  high: "Yuqori",
  medium: "O'rtacha",
  low: "Past",
};

export const GRANT_TARGET = 90;

export function clampScoreByCategory(category, value) {
  const limits = CATEGORY_LIMITS[category];
  if (!limits) return value;
  return Math.max(limits.min, Math.min(limits.max, Number.isFinite(value) ? value : 0));
}

export function calculateFinalScore(studentOrScores) {
  const scores = "scores" in studentOrScores ? studentOrScores.scores : studentOrScores;
  return SCORE_CATEGORIES.reduce((total, category) => total + Number(scores[category] ?? 0), 0);
}

export function calculateActivityScore(activityRequests) {
  const approvedSum = activityRequests
    .filter((request) => request.status === "approved")
    .reduce((total, request) => total + Number(request.approvedPoint ?? 0), 0);

  return Math.min(CATEGORY_LIMITS.activity.max, approvedSum);
}

export function getRiskLevel(finalScore) {
  if (finalScore <= 39) return "high";
  if (finalScore <= 79) return "medium";
  return "low";
}

export function getEligibility(finalScore) {
  if (finalScore >= GRANT_TARGET) {
    return { eligible: true, needed: 0, label: "Grantga loyiq" };
  }

  const needed = GRANT_TARGET - finalScore;
  return {
    eligible: false,
    needed,
    label: `Grant uchun yana ${needed} ball kerak`,
  };
}
