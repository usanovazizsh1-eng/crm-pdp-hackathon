import type { MonthlyScore, TeacherStudent } from "./teacher-mock-data";

import { monthOptions } from "./teacher-mock-data";

export function getCurrentMonthLabel(date = new Date()): string {
  return monthOptions[date.getMonth()] ?? monthOptions[0];
}

export function sortScoresByDateDesc(scores: MonthlyScore[]): MonthlyScore[] {
  return [...scores].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function getLatestScoreForStudent(
  studentId: string,
  scores: MonthlyScore[],
): MonthlyScore | undefined {
  return sortScoresByDateDesc(scores).find((score) => score.studentId === studentId);
}

export function getScoreForStudentMonth(
  studentId: string,
  month: string,
  scores: MonthlyScore[],
): MonthlyScore | undefined {
  return scores.find((score) => score.studentId === studentId && score.month === month);
}

export function getStudentsByGroup(
  group: string,
  students: TeacherStudent[],
): TeacherStudent[] {
  return students.filter((student) => student.group === group);
}

export function calculateAverageScore(scores: MonthlyScore[]): number | null {
  if (!scores.length) return null;
  const total = scores.reduce((sum, item) => sum + item.score, 0);
  return Number((total / scores.length).toFixed(1));
}

export function getTeacherStudentStatus(
  studentId: string,
  month: string,
  scores: MonthlyScore[],
): "Baholangan" | "Baholanmagan" {
  return getScoreForStudentMonth(studentId, month, scores) ? "Baholangan" : "Baholanmagan";
}

export function formatDateLabel(value: string): string {
  return value;
}
