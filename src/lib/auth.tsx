import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { demoUsers, getRoleHome, type DemoUser, type Role } from "./app-config";
import {
  loadActivityRequestsFromIndexedDb,
  saveActivityRequestsToIndexedDb,
} from "./activity-request-storage";
import {
  EMPTY_STUDENT_ADMIN_NOTES,
  initialAudit,
  initialLoginLogs,
  initialRequests,
  initialScoreLogs,
  initialStudents,
  type ActivityFile,
  type ActivityRequest,
  type AuditEntry,
  type LoginLogEntry,
  type ScoreLogEntry,
  type Scores,
  type Student,
} from "./mock-data";
import {
  CATEGORY_LIMITS,
  calculateActivityScore,
  clampScoreByCategory,
  type Category,
} from "./scoring";

type StaffRole = Exclude<Role, "student">;

type TutorAreaValue = 0 | 1 | null;

export interface TutorEvaluation {
  id: string;
  tutorId: string;
  studentId: string;
  areas: {
    academicSupport: TutorAreaValue;
    attendanceSupport: TutorAreaValue;
    disciplineSupport: TutorAreaValue;
    socialActivity: TutorAreaValue;
    responsibility: TutorAreaValue;
  };
  comment: string;
  createdAt: string;
}

export interface TutorEvaluationInput {
  studentId: string;
  areas: TutorEvaluation["areas"];
  comment: string;
}

export interface SubmitActivityRequestInput {
  type: ActivityRequest["type"];
  title: string;
  description: string;
  certificateFile: ActivityFile;
  proofFile: ActivityFile;
}

interface ScoreChangeInput {
  actor: DemoUser;
  studentId: string;
  category: Category;
  value: number;
}

interface TeacherAssignmentInput {
  actor: DemoUser;
  studentId: string;
  value: number;
}

interface TutorEvaluationSaveInput extends TutorEvaluationInput {
  actor: DemoUser;
}

interface AdminStudentReviewInput {
  actor: DemoUser;
  studentId: string;
  discipline: number;
  penalty: number;
  penaltyDescription: string;
  recovery: number;
  recoveryDescription: string;
  employment: number;
  employmentDescription: string;
}

interface DataContextState {
  students: Student[];
  activityRequests: ActivityRequest[];
  auditLogs: AuditEntry[];
  loginLogs: LoginLogEntry[];
  scoreLogs: ScoreLogEntry[];
  tutorEvaluations: TutorEvaluation[];
  addLoginLog: (user: DemoUser) => void;
  submitActivityRequest: (input: SubmitActivityRequestInput, actor: DemoUser | null) => {
    ok: boolean;
    error?: string;
  };
  approveActivityRequest: (
    requestId: string,
    approvedPoint: number,
    adminComment: string,
    actor: DemoUser | null,
  ) => { ok: boolean; error?: string };
  rejectActivityRequest: (
    requestId: string,
    reason: string,
    actor: DemoUser | null,
  ) => { ok: boolean; error?: string };
  updateSpecificScore: (input: ScoreChangeInput) => { ok: boolean; error?: string; value?: number };
  saveTeacherAssignment: (input: TeacherAssignmentInput) => {
    ok: boolean;
    error?: string;
    value?: number;
  };
  saveTutorEvaluation: (input: TutorEvaluationSaveInput) => {
    ok: boolean;
    error?: string;
    value?: number;
  };
  saveAdminStudentReview: (input: AdminStudentReviewInput) => {
    ok: boolean;
    error?: string;
    changed?: boolean;
  };
}

interface AuthContextState {
  currentUser: DemoUser | null;
  users: DemoUser[];
  login: (phone: string, password: string) => DemoUser | null;
  logout: () => void;
}

export interface AppState extends DataContextState, AuthContextState {
  currentStudent?: Student;
  teacherGroups: string[];
  teacherStudents: Student[];
  tutorGroups: string[];
  tutorStudents: Student[];
  saveMonthlyScore: (input: { studentId: string; score: number }) => {
    ok: boolean;
    error?: string;
    value?: number;
  };
  saveAdminStudentReview: (input: {
    studentId: string;
    discipline: number;
    penalty: number;
    penaltyDescription: string;
    recovery: number;
    recoveryDescription: string;
    employment: number;
    employmentDescription: string;
  }) => {
    ok: boolean;
    error?: string;
    changed?: boolean;
  };
}

const DataContext = createContext<DataContextState | null>(null);
const AuthContext = createContext<AuthContextState | null>(null);

export const CURRENT_USER_KEY = "pdp.currentUser";
const STUDENTS_KEY = "pdp.students";
const REQUESTS_KEY = "pdp.activityRequests";
const REQUESTS_SYNC_KEY = "pdp.activityRequests.sync";
const AUDIT_KEY = "pdp.auditLogs";
const LOGIN_LOGS_KEY = "pdp.loginLogs";
const SCORE_LOGS_KEY = "pdp.scoreLogs";
const TUTOR_EVALS_KEY = "pdp.tutorEvaluations";

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStored<T>(key: string, value: T) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Preserve in-memory app state even when persistent browser storage is unavailable.
  }
}

export function readStoredUser(): DemoUser | null {
  const storedUser = readStored<DemoUser | null>(CURRENT_USER_KEY, null);
  if (!storedUser) return null;

  return demoUsers.find((user) => user.id === storedUser.id) ?? storedUser;
}

function writeStoredUser(user: DemoUser | null) {
  if (typeof window === "undefined") return;

  if (!user) {
    try {
      localStorage.removeItem(CURRENT_USER_KEY);
    } catch {
      // Ignore storage cleanup failures.
    }
    return;
  }

  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore login persistence failures and keep the active session in memory.
  }
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeTimestamp() {
  return new Date().toISOString();
}

function getTutorTotal(areas: TutorEvaluation["areas"]) {
  const total =
    (areas.academicSupport ?? 0) +
    (areas.attendanceSupport ?? 0) +
    (areas.disciplineSupport ?? 0) +
    (areas.socialActivity ?? 0) +
    (areas.responsibility ?? 0);

  return clampScoreByCategory("tutor", total);
}

function normalizeTutorAreaValue(value: unknown): TutorAreaValue {
  return value === 1 ? 1 : null;
}

function normalizeTutorEvaluation(evaluation: TutorEvaluation): TutorEvaluation {
  return {
    ...evaluation,
    areas: {
      academicSupport: normalizeTutorAreaValue(evaluation.areas.academicSupport),
      attendanceSupport: normalizeTutorAreaValue(evaluation.areas.attendanceSupport),
      disciplineSupport: normalizeTutorAreaValue(evaluation.areas.disciplineSupport),
      socialActivity: normalizeTutorAreaValue(evaluation.areas.socialActivity),
      responsibility: normalizeTutorAreaValue(evaluation.areas.responsibility),
    },
  };
}

function normalizeTutorEvaluations(evaluations: TutorEvaluation[]) {
  return evaluations.map(normalizeTutorEvaluation);
}

function normalizeStudent(student: Student): Student {
  return {
    ...student,
    adminNotes: {
      ...EMPTY_STUDENT_ADMIN_NOTES,
      ...student.adminNotes,
    },
  };
}

function normalizeStudents(students: Student[]) {
  return students.map(normalizeStudent);
}

function readLegacyActivityRequests() {
  const storedRequests = readStored<unknown>(REQUESTS_KEY, initialRequests);
  return Array.isArray(storedRequests) ? (storedRequests as ActivityRequest[]) : initialRequests;
}

function normalizeActivityFileType(file: ActivityFile) {
  const explicitType = file.type.trim().toLowerCase();
  if (explicitType) {
    return explicitType;
  }

  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {
    return "image/jpeg";
  }

  if (lowerName.endsWith(".png")) {
    return "image/png";
  }

  if (lowerName.endsWith(".webp")) {
    return "image/webp";
  }

  if (lowerName.endsWith(".svg")) {
    return "image/svg+xml";
  }

  if (lowerName.endsWith(".pdf")) {
    return "application/pdf";
  }

  return "application/octet-stream";
}

function isSupportedActivityFile(file: ActivityFile) {
  const normalizedType = normalizeActivityFileType(file);

  return [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
  ].includes(normalizedType);
}

function touchActivityRequestsSync() {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(REQUESTS_SYNC_KEY, makeTimestamp());
  } catch {
    // Cross-tab sync is best-effort only.
  }
}

async function persistActivityRequestsSnapshot(requests: ActivityRequest[]) {
  const savedToIndexedDb = await saveActivityRequestsToIndexedDb(requests);

  if (savedToIndexedDb) {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(REQUESTS_KEY);
      } catch {
        // Ignore legacy storage cleanup failures.
      }
    }
    touchActivityRequestsSync();
    return;
  }

  try {
    writeStored(REQUESTS_KEY, requests);
  } catch {
    // Keep in-memory state even if the browser blocks persistent storage.
  }

  touchActivityRequestsSync();
}

async function loadActivityRequestsSnapshot() {
  const storedInIndexedDb = await loadActivityRequestsFromIndexedDb();

  if (storedInIndexedDb !== null) {
    return {
      requests: storedInIndexedDb,
      source: "indexeddb" as const,
    };
  }

  return {
    requests: readLegacyActivityRequests(),
    source: "localstorage" as const,
  };
}

function DataProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(() =>
    normalizeStudents(readStored(STUDENTS_KEY, initialStudents)),
  );
  const [activityRequests, setActivityRequests] = useState<ActivityRequest[]>(initialRequests);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() => readStored(AUDIT_KEY, initialAudit));
  const [loginLogs, setLoginLogs] = useState<LoginLogEntry[]>(() =>
    readStored(LOGIN_LOGS_KEY, initialLoginLogs),
  );
  const [scoreLogs, setScoreLogs] = useState<ScoreLogEntry[]>(() =>
    readStored(SCORE_LOGS_KEY, initialScoreLogs),
  );
  const [tutorEvaluations, setTutorEvaluations] = useState<TutorEvaluation[]>(() =>
    normalizeTutorEvaluations(readStored(TUTOR_EVALS_KEY, [])),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;

    const syncActivityRequests = async () => {
      const snapshot = await loadActivityRequestsSnapshot();

      if (cancelled) {
        return;
      }

      setActivityRequests(snapshot.requests);

      if (snapshot.source === "localstorage") {
        void persistActivityRequestsSnapshot(snapshot.requests);
      }
    };

    void syncActivityRequests();

    const handleStorage = (event: StorageEvent) => {
      if (!event.key) return;

      if (event.key === REQUESTS_KEY || event.key === REQUESTS_SYNC_KEY) {
        void syncActivityRequests();
        return;
      }

      try {
        switch (event.key) {
          case STUDENTS_KEY:
            setStudents(
              normalizeStudents(
                event.newValue ? (JSON.parse(event.newValue) as Student[]) : initialStudents,
              ),
            );
            break;
          case AUDIT_KEY:
            setAuditLogs(event.newValue ? (JSON.parse(event.newValue) as AuditEntry[]) : initialAudit);
            break;
          case LOGIN_LOGS_KEY:
            setLoginLogs(
              event.newValue ? (JSON.parse(event.newValue) as LoginLogEntry[]) : initialLoginLogs,
            );
            break;
          case SCORE_LOGS_KEY:
            setScoreLogs(
              event.newValue ? (JSON.parse(event.newValue) as ScoreLogEntry[]) : initialScoreLogs,
            );
            break;
          case TUTOR_EVALS_KEY:
            setTutorEvaluations(
              normalizeTutorEvaluations(
                event.newValue ? (JSON.parse(event.newValue) as TutorEvaluation[]) : [],
              ),
            );
            break;
          default:
            break;
        }
      } catch {
        // Ignore malformed storage values and preserve current in-memory state.
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const appendAudit = (entry: Omit<AuditEntry, "id" | "timestamp">) => {
    setAuditLogs((prev) => {
      const next = [{ ...entry, id: makeId("AUD"), timestamp: makeTimestamp() }, ...prev];
      writeStored(AUDIT_KEY, next);
      return next;
    });
  };

  const appendScoreLog = (entry: Omit<ScoreLogEntry, "id" | "timestamp">) => {
    setScoreLogs((prev) => {
      const next = [{ ...entry, id: makeId("SCORE"), timestamp: makeTimestamp() }, ...prev];
      writeStored(SCORE_LOGS_KEY, next);
      return next;
    });
  };

  const updateStudentScoreInternal = ({
    actor,
    studentId,
    category,
    value,
  }: ScoreChangeInput): { ok: boolean; error?: string; value?: number } => {
    const foundStudent = students.find((student) => student.id === studentId) ?? null;
    const nextValue = clampScoreByCategory(category, value);

    if (!foundStudent) {
      return { ok: false, error: "Talaba topilmadi" };
    }

    const previousValue = foundStudent.scores[category];
    if (previousValue === nextValue) {
      return { ok: true, value: nextValue };
    }

    const nextStudents = students.map((student) =>
      student.id !== studentId
        ? student
        : {
            ...student,
            scores: {
              ...student.scores,
              [category]: nextValue,
            },
          },
    );

    setStudents(nextStudents);
    writeStored(STUDENTS_KEY, nextStudents);

    if (previousValue !== nextValue) {
      appendScoreLog({
        changedById: actor.id,
        changedByName: actor.fullName,
        changedByRole: actor.role as StaffRole,
        studentId,
        studentName: foundStudent.fullName,
        category,
        oldValue: previousValue,
        newValue: nextValue,
      });
      appendAudit({
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `${category} bali yangilandi`,
        targetId: studentId,
      });
    }

    return { ok: true, value: nextValue };
  };

  const value: DataContextState = {
    students,
    activityRequests,
    auditLogs,
    loginLogs,
    scoreLogs,
    tutorEvaluations,
    addLoginLog: (user) => {
      setLoginLogs((prev) => {
        const next = [
          {
            id: makeId("LOGIN"),
            userId: user.id,
            fullName: user.fullName,
            role: user.role,
            timestamp: makeTimestamp(),
          },
          ...prev,
        ];
        writeStored(LOGIN_LOGS_KEY, next);
        return next;
      });

      appendAudit({
        actorName: user.fullName,
        actorRole: user.role,
        action: "Tizimga kirish",
        targetId: user.id,
      });
    },
    submitActivityRequest: (input, actor) => {
      if (!actor || actor.role !== "student") {
        return { ok: false, error: "Faqat talaba ariza yubora oladi" };
      }

      const files = [input.certificateFile, input.proofFile];
      const invalidFile = files.find((file) => !isSupportedActivityFile(file));
      if (invalidFile) {
        return { ok: false, error: "Faqat JPG, PNG, WEBP, SVG yoki PDF fayl yuklash mumkin" };
      }

      const nextRequest: ActivityRequest = {
        id: makeId("REQ"),
        studentId: actor.id,
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        certificateFile: {
          ...input.certificateFile,
          type: normalizeActivityFileType(input.certificateFile),
        },
        proofFile: {
          ...input.proofFile,
          type: normalizeActivityFileType(input.proofFile),
        },
        status: "pending",
        approvedPoint: null,
        adminComment: null,
        createdAt: makeTimestamp(),
        reviewedAt: null,
        reviewedBy: null,
      };

      const nextRequests = [nextRequest, ...activityRequests];
      setActivityRequests(nextRequests);
      void persistActivityRequestsSnapshot(nextRequests);

      appendAudit({
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `Yangi faollik arizasi yuborildi (${nextRequest.id})`,
        targetId: actor.id,
      });

      return { ok: true };
    },
    approveActivityRequest: (requestId, approvedPoint, adminComment, actor) => {
      if (!actor || actor.role !== "admin") {
        return { ok: false, error: "Faqat administrator arizani ko'rib chiqadi" };
      }
      if (!adminComment.trim()) {
        return { ok: false, error: "Izoh majburiy" };
      }

      const nextPoint = Math.max(0, approvedPoint);
      const targetRequest = activityRequests.find((request) => request.id === requestId) ?? null;

      if (!targetRequest) {
        return { ok: false, error: "Ariza topilmadi" };
      }

      const nextRequestsSnapshot = activityRequests.map((request) =>
        request.id !== requestId
          ? request
          : {
              ...request,
              status: "approved" as const,
              approvedPoint: nextPoint,
              adminComment: adminComment.trim(),
              reviewedAt: makeTimestamp(),
              reviewedBy: actor.fullName,
            },
      );

      setActivityRequests(nextRequestsSnapshot);
      void persistActivityRequestsSnapshot(nextRequestsSnapshot);

      const studentRequests = nextRequestsSnapshot.filter(
        (request) => request.studentId === targetRequest.studentId,
      );
      const activityScore = calculateActivityScore(studentRequests);
      updateStudentScoreInternal({
        actor,
        studentId: targetRequest.studentId,
        category: "activity",
        value: activityScore,
      });

      appendAudit({
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `Faollik arizasi tasdiqlandi (${requestId})`,
        targetId: targetRequest.studentId,
      });

      return { ok: true };
    },
    rejectActivityRequest: (requestId, reason, actor) => {
      if (!actor || actor.role !== "admin") {
        return { ok: false, error: "Faqat administrator arizani ko'rib chiqadi" };
      }
      if (!reason.trim()) {
        return { ok: false, error: "Rad etish sababi majburiy" };
      }

      const targetRequest = activityRequests.find((request) => request.id === requestId) ?? null;

      if (!targetRequest) {
        return { ok: false, error: "Ariza topilmadi" };
      }

      const nextRequestsSnapshot = activityRequests.map((request) =>
        request.id !== requestId
          ? request
          : {
              ...request,
              status: "rejected" as const,
              approvedPoint: null,
              adminComment: reason.trim(),
              reviewedAt: makeTimestamp(),
              reviewedBy: actor.fullName,
            },
      );

      setActivityRequests(nextRequestsSnapshot);
      void persistActivityRequestsSnapshot(nextRequestsSnapshot);

      const studentRequests = nextRequestsSnapshot.filter(
        (request) => request.studentId === targetRequest.studentId,
      );
      const activityScore = calculateActivityScore(studentRequests);
      updateStudentScoreInternal({
        actor,
        studentId: targetRequest.studentId,
        category: "activity",
        value: activityScore,
      });

      appendAudit({
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `Faollik arizasi rad etildi (${requestId})`,
        targetId: targetRequest.studentId,
      });

      return { ok: true };
    },
    updateSpecificScore: updateStudentScoreInternal,
    saveTeacherAssignment: ({ actor, studentId, value }) => {
      if (actor.role !== "teacher") {
        return { ok: false, error: "Faqat o'qituvchi assignment balini kiritadi" };
      }

      const currentStudent = students.find((student) => student.id === studentId) ?? null;
      if (!currentStudent) {
        return { ok: false, error: "Talaba topilmadi" };
      }

      if (currentStudent.scores.assignment >= CATEGORY_LIMITS.assignment.max) {
        return {
          ok: false,
          error: "Assignment bo'yicha limitga erishilgan. Qayta ball berib bo'lmaydi.",
        };
      }

      return updateStudentScoreInternal({
        actor,
        studentId,
        category: "assignment",
        value,
      });
    },
    saveTutorEvaluation: ({ actor, studentId, areas, comment }) => {
      if (actor.role !== "tutor") {
        return { ok: false, error: "Faqat tyutor baholashi mumkin" };
      }

      const currentEvaluation =
        tutorEvaluations.find((item) => item.studentId === studentId) ?? null;
      const nextAreas: TutorEvaluation["areas"] = {
        academicSupport:
          currentEvaluation?.areas.academicSupport === 1 || areas.academicSupport === 1 ? 1 : null,
        attendanceSupport:
          currentEvaluation?.areas.attendanceSupport === 1 || areas.attendanceSupport === 1 ? 1 : null,
        disciplineSupport:
          currentEvaluation?.areas.disciplineSupport === 1 || areas.disciplineSupport === 1 ? 1 : null,
        socialActivity:
          currentEvaluation?.areas.socialActivity === 1 || areas.socialActivity === 1 ? 1 : null,
        responsibility:
          currentEvaluation?.areas.responsibility === 1 || areas.responsibility === 1 ? 1 : null,
      };

      const values = Object.values(areas);
      if (values.some((score) => score !== null && score !== 1)) {
        return { ok: false, error: "Har bir mezon uchun 1 kiriting yoki bo'sh qoldiring" };
      }

      const total = getTutorTotal(nextAreas);
      const trimmedComment = comment.trim();
      const changed =
        !currentEvaluation ||
        currentEvaluation.comment !== trimmedComment ||
        currentEvaluation.areas.academicSupport !== nextAreas.academicSupport ||
        currentEvaluation.areas.attendanceSupport !== nextAreas.attendanceSupport ||
        currentEvaluation.areas.disciplineSupport !== nextAreas.disciplineSupport ||
        currentEvaluation.areas.socialActivity !== nextAreas.socialActivity ||
        currentEvaluation.areas.responsibility !== nextAreas.responsibility;
      const allAreasLocked =
        nextAreas.academicSupport === 1 &&
        nextAreas.attendanceSupport === 1 &&
        nextAreas.disciplineSupport === 1 &&
        nextAreas.socialActivity === 1 &&
        nextAreas.responsibility === 1;

      if (!changed) {
        if (allAreasLocked) {
          return {
            ok: false,
            error: "Tyutor mezonlari bo'yicha limitga erishilgan. Qayta ball berib bo'lmaydi.",
          };
        }

        return { ok: true, value: total };
      }

      const nextEntry: TutorEvaluation = normalizeTutorEvaluation({
        id: currentEvaluation?.id ?? makeId("TUTOR"),
        tutorId: actor.id,
        studentId,
        areas: nextAreas,
        comment: trimmedComment,
        createdAt: currentEvaluation?.createdAt ?? makeTimestamp(),
      });

      const nextEvaluations = [nextEntry, ...tutorEvaluations.filter((item) => item.studentId !== studentId)];
      setTutorEvaluations(nextEvaluations);
      writeStored(TUTOR_EVALS_KEY, nextEvaluations);

      return updateStudentScoreInternal({
        actor,
        studentId,
        category: "tutor",
        value: total,
      });
    },
    saveAdminStudentReview: ({
      actor,
      studentId,
      discipline,
      penalty,
      penaltyDescription,
      recovery,
      recoveryDescription,
      employment,
      employmentDescription,
    }) => {
      if (actor.role !== "admin") {
        return { ok: false, error: "Faqat administrator tahrirlashi mumkin" };
      }

      const disciplineValue = Number(discipline);
      const penaltyValue = Number(penalty);
      const recoveryValue = Number(recovery);
      const employmentValue = Number(employment);

      if (!Number.isFinite(disciplineValue) || disciplineValue < 0 || disciplineValue > 10) {
        return { ok: false, error: "Intizom bali 0 dan 10 gacha bo'lishi kerak" };
      }

      if (!Number.isFinite(penaltyValue) || penaltyValue < 0 || penaltyValue > 20) {
        return { ok: false, error: "Jarima 0 dan 20 gacha bo'lishi kerak" };
      }

      if (!Number.isFinite(recoveryValue) || recoveryValue < 0) {
        return { ok: false, error: "Qayta tiklash bali noto'g'ri" };
      }

      if (!Number.isFinite(employmentValue) || employmentValue < 0 || employmentValue > 10) {
        return { ok: false, error: "Bandlik bali 0 dan 10 gacha bo'lishi kerak" };
      }

      const trimmedPenaltyDescription = penaltyDescription.trim();
      const trimmedRecoveryDescription = recoveryDescription.trim();
      const trimmedEmploymentDescription = employmentDescription.trim();

      if (penaltyValue > 0 && !trimmedPenaltyDescription) {
        return { ok: false, error: "Jarima uchun tavsif kiriting" };
      }

      if (employmentValue > 0 && !trimmedEmploymentDescription) {
        return { ok: false, error: "Bandlik uchun tavsif kiriting" };
      }

      const maxRecovery = penaltyValue > 0 ? Math.min(CATEGORY_LIMITS.recovery.max, penaltyValue / 2) : 0;
      if (penaltyValue === 0 && recoveryValue > 0) {
        return { ok: false, error: "Jarimasiz talabaga qayta tiklash qo'llanmaydi" };
      }

      if (recoveryValue > maxRecovery) {
        return {
          ok: false,
          error: `Qayta tiklash bali jarimaning 50% idan oshmasligi kerak (maksimum ${maxRecovery})`,
        };
      }

      if (recoveryValue > 0 && !trimmedRecoveryDescription) {
        return { ok: false, error: "Qayta tiklash uchun tavsif kiriting" };
      }

      const currentStudent = students.find((student) => student.id === studentId) ?? null;
      if (!currentStudent) {
        return { ok: false, error: "Talaba topilmadi" };
      }

      const nextDiscipline = clampScoreByCategory("discipline", disciplineValue);
      const nextPenalty = penaltyValue > 0 ? -penaltyValue : 0;
      const nextRecovery = penaltyValue > 0 ? clampScoreByCategory("recovery", recoveryValue) : 0;
      const nextEmployment = clampScoreByCategory("employment", employmentValue);

      const updatedStudent = normalizeStudent({
        ...currentStudent,
        scores: {
          ...currentStudent.scores,
          discipline: nextDiscipline,
          penalty: nextPenalty,
          recovery: nextRecovery,
          employment: nextEmployment,
        },
        adminNotes: {
          penalty: nextPenalty !== 0 ? trimmedPenaltyDescription : "",
          recovery: nextRecovery !== 0 ? trimmedRecoveryDescription : "",
          employment: nextEmployment !== 0 ? trimmedEmploymentDescription : "",
        },
      });

      const changed =
        currentStudent.scores.discipline !== updatedStudent.scores.discipline ||
        currentStudent.scores.penalty !== updatedStudent.scores.penalty ||
        currentStudent.scores.recovery !== updatedStudent.scores.recovery ||
        currentStudent.scores.employment !== updatedStudent.scores.employment ||
        currentStudent.adminNotes.penalty !== updatedStudent.adminNotes.penalty ||
        currentStudent.adminNotes.recovery !== updatedStudent.adminNotes.recovery ||
        currentStudent.adminNotes.employment !== updatedStudent.adminNotes.employment;

      if (!changed) {
        return { ok: true, changed: false };
      }

      const nextStudents = students.map((student) => (student.id === studentId ? updatedStudent : student));
      setStudents(nextStudents);
      writeStored(STUDENTS_KEY, nextStudents);

      const categoriesToTrack: Array<keyof Scores> = ["discipline", "penalty", "recovery", "employment"];
      for (const category of categoriesToTrack) {
        if (currentStudent.scores[category] === updatedStudent.scores[category]) continue;

        appendScoreLog({
          changedById: actor.id,
          changedByName: actor.fullName,
          changedByRole: actor.role as StaffRole,
          studentId,
          studentName: currentStudent.fullName,
          category,
          oldValue: currentStudent.scores[category],
          newValue: updatedStudent.scores[category],
        });
      }

      appendAudit({
        actorName: actor.fullName,
        actorRole: actor.role,
        action: "Talabaning qo'shimcha ballari yangilandi",
        targetId: studentId,
      });

      return { ok: true, changed: true };
    },
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function AuthProvider({ children }: { children: ReactNode }) {
  const data = useDataContext();
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => readStoredUser());

  const value: AuthContextState = {
    currentUser,
    users: demoUsers,
    login: (phone, password) => {
      const user =
        demoUsers.find((item) => item.phone === phone && item.password === password) ?? null;

      if (user) {
        writeStoredUser(user);
        setCurrentUser(user);
        data.addLoginLog(user);
      }

      return user;
    },
    logout: () => {
      writeStoredUser(null);
      setCurrentUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <DataProvider>
      <AuthProvider>{children}</AuthProvider>
    </DataProvider>
  );
}

function useDataContext(): DataContextState {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useDataContext must be inside DataProvider");
  return ctx;
}

function useAuthContext(): AuthContextState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be inside AuthProvider");
  return ctx;
}

export function useApp(): AppState {
  const data = useDataContext();
  const auth = useAuthContext();

  const currentStudent = useMemo(
    () => data.students.find((student) => student.id === auth.currentUser?.id),
    [auth.currentUser?.id, data.students],
  );

  const teacherGroups = useMemo(
    () => (auth.currentUser?.role === "teacher" ? auth.currentUser.assignedGroups ?? [] : []),
    [auth.currentUser],
  );

  const tutorGroups = useMemo(
    () => (auth.currentUser?.role === "tutor" ? auth.currentUser.assignedGroups ?? [] : []),
    [auth.currentUser],
  );

  const teacherStudents = useMemo(
    () => data.students.filter((student) => teacherGroups.includes(student.group)),
    [data.students, teacherGroups],
  );

  const tutorStudents = useMemo(
    () => data.students.filter((student) => tutorGroups.includes(student.group)),
    [data.students, tutorGroups],
  );

  return {
    ...data,
    ...auth,
    currentStudent,
    teacherGroups,
    teacherStudents,
    tutorGroups,
    tutorStudents,
    submitActivityRequest: (input) => data.submitActivityRequest(input, auth.currentUser),
    approveActivityRequest: (requestId, approvedPoint, adminComment) =>
      data.approveActivityRequest(requestId, approvedPoint, adminComment, auth.currentUser),
    rejectActivityRequest: (requestId, reason) =>
      data.rejectActivityRequest(requestId, reason, auth.currentUser),
    updateSpecificScore: (studentId, category, value) => {
      if (!auth.currentUser || auth.currentUser.role === "student") {
        return { ok: false, error: "Ruxsat etilmagan amal" };
      }

      return data.updateSpecificScore({
        actor: auth.currentUser,
        studentId,
        category,
        value,
      });
    },
    saveMonthlyScore: ({ studentId, score }) => {
      if (!auth.currentUser) {
        return { ok: false, error: "Foydalanuvchi topilmadi" };
      }

      return data.saveTeacherAssignment({
        actor: auth.currentUser,
        studentId,
        value: score,
      });
    },
    saveTutorEvaluation: (input) => {
      if (!auth.currentUser) {
        return { ok: false, error: "Foydalanuvchi topilmadi" };
      }

      return data.saveTutorEvaluation({
        actor: auth.currentUser,
        ...input,
      });
    },
    saveAdminStudentReview: (input) => {
      if (!auth.currentUser) {
        return { ok: false, error: "Foydalanuvchi topilmadi" };
      }

      return data.saveAdminStudentReview({
        actor: auth.currentUser,
        ...input,
      });
    },
  };
}

export function getStudentById(students: Student[], studentId: string) {
  return students.find((student) => student.id === studentId);
}

export function getStudentName(students: Student[], studentId: string) {
  return getStudentById(students, studentId)?.fullName ?? studentId;
}

export function getStudentScore(student: Student, category: keyof Scores) {
  return student.scores[category];
}

export { getRoleHome as roleHome };
