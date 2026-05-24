export {
  CATEGORY_LIMITS,
  SCORE_CATEGORIES,
  GRANT_TARGET,
  categoryLabels,
  riskLabels,
  clampScoreByCategory,
  calculateFinalScore,
  calculateActivityScore,
  getEligibility,
  getRiskLevel,
} from "@/utils/scoring.js";

export type { Category, RiskLevel } from "@/utils/scoring.js";
