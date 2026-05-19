import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  users as seedUsers, initialStudents, initialRequests, initialAudit,
  type User, type Student, type ActivityRequest, type AuditEntry, type Role,
} from "./mock-data";
import { calculateActivityScore, clampScoreByCategory, type Category } from "./scoring";

interface AppState {
  currentUser: User | null;
  students: Student[];
  requests: ActivityRequest[];
  audit: AuditEntry[];
  login: (phone: string, password: string) => User | null;
  logout: () => void;
  submitRequest: (req: Omit<ActivityRequest, "id" | "status" | "approvedPoint" | "adminComment" | "createdAt">) => void;
  approveRequest: (id: string, approvedPoint: number, comment?: string) => void;
  rejectRequest: (id: string, reason: string) => void;
  updateSpecificScore: (studentId: string, category: Category, value: number) => void;
}

const Ctx = createContext<AppState | null>(null);
const LS_USER = "pdp.currentUser";

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try { const raw = localStorage.getItem(LS_USER); return raw ? JSON.parse(raw) : null; } catch { return null; }
  });
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [requests, setRequests] = useState<ActivityRequest[]>(initialRequests);
  const [audit, setAudit] = useState<AuditEntry[]>(initialAudit);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (currentUser) localStorage.setItem(LS_USER, JSON.stringify(currentUser));
    else localStorage.removeItem(LS_USER);
  }, [currentUser]);

  const addAudit = (action: string, target: string) => {
    setAudit((a) => [
      { id: `A-${Date.now()}`, who: currentUser?.fullName ?? "System", action, target, at: new Date().toISOString().slice(0, 16).replace("T", " ") },
      ...a,
    ]);
  };

  const recomputeActivity = (studentId: string, allRequests: ActivityRequest[]) => {
    setStudents((prev) => prev.map((s) => {
      if (s.id !== studentId) return s;
      const score = calculateActivityScore(allRequests.filter((r) => r.studentId === studentId));
      return { ...s, scores: { ...s.scores, activity: score } };
    }));
  };

  const value: AppState = useMemo(() => ({
    currentUser, students, requests, audit,
    login: (phone, password) => {
      const u = seedUsers.find((x) => x.phone === phone && x.password === password) ?? null;
      setCurrentUser(u);
      return u;
    },
    logout: () => setCurrentUser(null),
    submitRequest: (req) => {
      const id = `REQ-${String(Date.now()).slice(-5)}`;
      const newReq: ActivityRequest = {
        ...req, id, status: "pending", approvedPoint: null, adminComment: null,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setRequests((r) => [newReq, ...r]);
      addAudit(`Yangi ariza yuborildi (${id})`, req.studentId);
    },
    approveRequest: (id, approvedPoint, comment) => {
      setRequests((prev) => {
        const next = prev.map((r) => r.id === id
          ? { ...r, status: "approved" as const, approvedPoint, adminComment: comment ?? "Tasdiqlandi" }
          : r);
        const req = next.find((r) => r.id === id);
        if (req) recomputeActivity(req.studentId, next);
        return next;
      });
      addAudit(`Ariza tasdiqlandi (${id})`, id);
    },
    rejectRequest: (id, reason) => {
      setRequests((prev) => prev.map((r) => r.id === id
        ? { ...r, status: "rejected" as const, adminComment: reason, approvedPoint: 0 }
        : r));
      addAudit(`Ariza rad etildi (${id})`, id);
    },
    updateSpecificScore: (studentId, category, value) => {
      const v = clampScoreByCategory(category, value);
      setStudents((prev) => prev.map((s) => s.id === studentId
        ? { ...s, scores: { ...s.scores, [category]: v } } : s));
      addAudit(`Ball o'zgartirildi: ${category} = ${v}`, studentId);
    },
  }), [currentUser, students, requests, audit]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}

export function roleHome(role: Role): string {
  switch (role) {
    case "admin": return "/admin";
    case "teacher": return "/teacher";
    case "tutor": return "/tutor";
    case "student": return "/student";
  }
}
