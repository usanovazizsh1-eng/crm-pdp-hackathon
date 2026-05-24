import type { ActivityRequest, Scores, Student } from "@/lib/mock-data";

export type Category = keyof Scores;
export type RiskLevel = "high" | "medium" | "low";

export declare const CATEGORY_LIMITS: Record<Category, { min: number; max: number }>;
export declare const SCORE_CATEGORIES: Category[];
export declare const categoryLabels: Record<Category, string>;
export declare const riskLabels: Record<RiskLevel, string>;
export declare const GRANT_TARGET: number;

export declare function clampScoreByCategory(category: Category, value: number): number;
export declare function calculateFinalScore(studentOrScores: Student | Scores): number;
export declare function calculateActivityScore(activityRequests: ActivityRequest[]): number;
export declare function getRiskLevel(finalScore: number): RiskLevel;
export declare function getEligibility(finalScore: number): {
  eligible: boolean;
  needed: number;
  label: string;
};
