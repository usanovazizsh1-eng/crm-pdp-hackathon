import { createContext, useContext, useState, type ReactNode } from "react";

import { demoUsers, getRoleHome, type DemoUser } from "./app-config";
import {
  initialMonthlyScores,
  MonthlyScoreInput,
  teacherStudentsMock,
  TEACHER_SCORE_STORAGE_KEY,
  type MonthlyScore,
  type TeacherStudent,
} from "./teacher-mock-data";

interface AppState {
  currentUser: DemoUser | null;
  teacherStudents: TeacherStudent[];
  teacherScores: MonthlyScore[];
  login: (phone: string, password: string) => DemoUser | null;
  logout: () => void;
  saveMonthlyScore: (input: MonthlyScoreInput) => void;
}

const Ctx = createContext<AppState | null>(null);
export const CURRENT_USER_KEY = "pdp.currentUser";

export function readStoredUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: DemoUser | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return;
  }
  localStorage.removeItem(CURRENT_USER_KEY);
}

function readStoredScores(): MonthlyScore[] {
  if (typeof window === "undefined") return initialMonthlyScores;
  try {
    const raw = localStorage.getItem(TEACHER_SCORE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as MonthlyScore[]) : initialMonthlyScores;
  } catch {
    return initialMonthlyScores;
  }
}

function writeStoredScores(scores: MonthlyScore[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_SCORE_STORAGE_KEY, JSON.stringify(scores));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => readStoredUser());
  const [monthlyScores, setMonthlyScores] = useState<MonthlyScore[]>(() => readStoredScores());

  const teacherGroups =
    currentUser?.role === "teacher" ? (currentUser.assignedGroups ?? []) : [];
  const teacherStudents =
    currentUser?.role === "teacher"
      ? teacherStudentsMock.filter((student) => teacherGroups.includes(student.group))
      : [];
  const teacherScores =
    currentUser?.role === "teacher"
      ? monthlyScores.filter((score) => score.teacherId === currentUser.id)
      : [];

  const value: AppState = {
    currentUser,
    teacherStudents,
    teacherScores,
    login: (phone, password) => {
      const user = demoUsers.find((item) => item.phone === phone && item.password === password) ?? null;
      writeStoredUser(user);
      setCurrentUser(user);
      return user;
    },
    logout: () => {
      writeStoredUser(null);
      setCurrentUser(null);
    },
    saveMonthlyScore: (input) => {
      if (!currentUser || currentUser.role !== "teacher") return;

      setMonthlyScores((prev) => {
        const next = (() => {
          const existing = prev.find(
            (score) =>
              score.teacherId === currentUser.id &&
              score.studentId === input.studentId &&
              score.month === input.month,
          );

          if (existing) {
            return prev.map((score) =>
              score.id === existing.id
                ? {
                    ...score,
                    group: input.group,
                    score: input.score,
                    comment: input.comment,
                    createdAt: new Date().toISOString().slice(0, 10),
                  }
                : score,
            );
          }

          const newScore: MonthlyScore = {
            id: `score-${Date.now()}`,
            teacherId: currentUser.id,
            studentId: input.studentId,
            group: input.group,
            month: input.month,
            score: input.score,
            comment: input.comment,
            createdAt: new Date().toISOString().slice(0, 10),
          };

          return [newScore, ...prev];
        })();

        writeStoredScores(next);
        return next;
      });
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}

export { getRoleHome as roleHome };
