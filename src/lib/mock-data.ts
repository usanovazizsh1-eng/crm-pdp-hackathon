// Mock data. Later replace with API calls (keep function signatures stable).

export type Role = "admin" | "teacher" | "tutor" | "student";

export interface User {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  role: Role;
  group?: string;
}

export interface Scores {
  academic: number;
  attendance: number;
  assignment: number;
  activity: number;
  tutor: number;
  discipline: number;
  penalty: number;
  recovery: number;
  employment: number;
}

export interface Student {
  id: string;
  fullName: string;
  studentId: string;
  group: string;
  phone: string;
  status: string;
  scores: Scores;
}

export type ActivityType =
  | "certificate"
  | "hackathon"
  | "competition"
  | "startup"
  | "mentorship"
  | "volunteering"
  | "soft_skills"
  | "networking"
  | "other";

export type RequestStatus = "pending" | "approved" | "rejected";

export interface ActivityFile {
  name: string;
  type: string;
  url: string;
}

export interface ActivityRequest {
  id: string;
  studentId: string;
  type: ActivityType;
  title: string;
  description: string;
  files: ActivityFile[];
  status: RequestStatus;
  requestedPoint: number;
  approvedPoint: number | null;
  adminComment: string | null;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  who: string;
  action: string;
  target: string;
  at: string;
}

export const users: User[] = [
  { id: "admin-1", fullName: "Admin User", phone: "+998900000001", password: "123456", role: "admin" },
  { id: "teacher-1", fullName: "Mentor User", phone: "+998900000002", password: "123456", role: "teacher" },
  { id: "tutor-1", fullName: "Tutor User", phone: "+998900000003", password: "123456", role: "tutor" },
  { id: "250499", fullName: "SHOSALIMOV SHOBDULAZIZ DONTIYOROVICH", phone: "+998900000004", password: "123456", role: "student", group: "25-216" },
  { id: "250504", fullName: "GANISHEROV XALILULLOH BEKZOD O‘G‘LI", phone: "+998900000005", password: "123456", role: "student", group: "25-203" },
  { id: "250481", fullName: "ERGASHEV HUMOYUN DONTIYOR O‘G‘LI", phone: "+998900000006", password: "123456", role: "student", group: "25-216" },
];

export const initialStudents: Student[] = [
  {
    id: "250499", fullName: "SHOSALIMOV SHOBDULAZIZ DONTIYOROVICH", studentId: "250499",
    group: "25-216", phone: "+998900000004", status: "Grant",
    scores: { academic: 36, attendance: 18, assignment: 12, activity: 7, tutor: 4, discipline: 8, penalty: -2, recovery: 1, employment: 0 },
  },
  {
    id: "250504", fullName: "GANISHEROV XALILULLOH BEKZOD O‘G‘LI", studentId: "250504",
    group: "25-203", phone: "+998900000005", status: "Grant",
    scores: { academic: 30, attendance: 17, assignment: 10, activity: 4, tutor: 3, discipline: 7, penalty: -1, recovery: 0, employment: 0 },
  },
  {
    id: "250481", fullName: "ERGASHEV HUMOYUN DONTIYOR O‘G‘LI", studentId: "250481",
    group: "25-216", phone: "+998900000006", status: "Grant",
    scores: { academic: 18, attendance: 14, assignment: 6, activity: 2, tutor: 2, discipline: 5, penalty: -5, recovery: 0, employment: 0 },
  },
];

export const initialRequests: ActivityRequest[] = [
  {
    id: "REQ-001", studentId: "250499", type: "certificate",
    title: "AWS Cloud Practitioner Certificate", description: "AWS sertifikati yuklandi",
    files: [{ name: "certificate.pdf", type: "application/pdf", url: "/uploads/certificate.pdf" }],
    status: "pending", requestedPoint: 2, approvedPoint: null, adminComment: null, createdAt: "2026-01-15",
  },
  {
    id: "REQ-002", studentId: "250504", type: "hackathon",
    title: "University Hackathon", description: "Hackathonda qatnashganini tasdiqlovchi rasm",
    files: [{ name: "hackathon.jpg", type: "image/jpeg", url: "/uploads/hackathon.jpg" }],
    status: "approved", requestedPoint: 1, approvedPoint: 1, adminComment: "Tasdiqlandi", createdAt: "2026-01-12",
  },
];

export const initialAudit: AuditEntry[] = [
  { id: "A-1", who: "Admin User", action: "Ariza tasdiqlandi (REQ-002)", target: "250504", at: "2026-01-12 14:20" },
];

export const activityTypeLabels: Record<ActivityType, string> = {
  certificate: "Sertifikat",
  hackathon: "Hackathon",
  competition: "Tanlov",
  startup: "Startap",
  mentorship: "Mentorlik",
  volunteering: "Ko‘ngillilik",
  soft_skills: "Soft skills",
  networking: "Networking",
  other: "Boshqa faollik",
};

export const statusLabels: Record<RequestStatus, string> = {
  pending: "Kutilmoqda",
  approved: "Tasdiqlandi",
  rejected: "Rad etildi",
};
