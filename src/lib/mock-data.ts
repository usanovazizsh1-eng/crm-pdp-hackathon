import type { Role } from "./app-config";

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

export interface StudentAdminNotes {
  penalty: string;
  recovery: string;
  employment: string;
}

export interface Student {
  id: string;
  fullName: string;
  studentId: string;
  group: string;
  phone: string;
  status: string;
  scores: Scores;
  adminNotes: StudentAdminNotes;
}

export const EMPTY_STUDENT_ADMIN_NOTES: StudentAdminNotes = {
  penalty: "",
  recovery: "",
  employment: "",
};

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
  size?: number;
}

export interface ActivityRequest {
  id: string;
  studentId: string;
  type: ActivityType;
  title: string;
  description: string;
  certificateFile: ActivityFile;
  proofFile: ActivityFile;
  status: RequestStatus;
  approvedPoint: number | null;
  adminComment: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
}

export interface LoginLogEntry {
  id: string;
  userId: string;
  fullName: string;
  role: Role;
  timestamp: string;
}

export interface ScoreLogEntry {
  id: string;
  changedById: string;
  changedByName: string;
  changedByRole: Exclude<Role, "student">;
  studentId: string;
  studentName: string;
  category: keyof Scores;
  oldValue: number;
  newValue: number;
  timestamp: string;
}

export interface AuditEntry {
  id: string;
  actorName: string;
  actorRole: Role | "system";
  action: string;
  targetId: string;
  timestamp: string;
}

function createSvgFile(name: string, title: string, subtitle: string, accent: string): ActivityFile {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
      <rect width="1200" height="900" fill="#f8fafc"/>
      <rect x="90" y="90" width="1020" height="720" rx="36" fill="white" stroke="${accent}" stroke-width="8"/>
      <rect x="150" y="160" width="900" height="88" rx="18" fill="${accent}" fill-opacity="0.12"/>
      <text x="150" y="220" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#0f172a">
        ${title}
      </text>
      <text x="150" y="320" font-family="Arial, sans-serif" font-size="28" fill="#475569">
        ${subtitle}
      </text>
      <text x="150" y="420" font-family="Arial, sans-serif" font-size="24" fill="#64748b">
        PDP Grant Monitoring Demo
      </text>
      <rect x="150" y="500" width="320" height="140" rx="24" fill="${accent}" fill-opacity="0.18"/>
      <text x="182" y="585" font-family="Arial, sans-serif" font-size="42" font-weight="700" fill="${accent}">
        TASDIQ
      </text>
    </svg>
  `.trim();

  return {
    name,
    type: "image/svg+xml",
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  };
}

export const initialStudents: Student[] = [
  {
    id: "250499",
    fullName: "SHOSALIMOV SHOBDULAZIZ DONTIYOROVICH",
    studentId: "250499",
    group: "25-216",
    phone: "+998900000004",
    status: "Grant",
    scores: {
      academic: 36,
      attendance: 18,
      assignment: 12,
      activity: 6,
      tutor: 4,
      discipline: 8,
      penalty: -2,
      recovery: 1,
      employment: 0,
    },
    adminNotes: {
      penalty: "Davomat bo'yicha ogohlantirish berilgan.",
      recovery: "Kamchiliklarning bir qismi bartaraf etilgan.",
      employment: "",
    },
  },
  {
    id: "250504",
    fullName: "GANISHEROV XALILULLOH BEKZOD O'G'LI",
    studentId: "250504",
    group: "25-203",
    phone: "+998900000005",
    status: "Grant",
    scores: {
      academic: 30,
      attendance: 17,
      assignment: 10,
      activity: 4,
      tutor: 3,
      discipline: 7,
      penalty: -1,
      recovery: 0,
      employment: 0,
    },
    adminNotes: {
      penalty: "Ichki tartib buzilgani uchun jarima yozilgan.",
      recovery: "",
      employment: "",
    },
  },
  {
    id: "250481",
    fullName: "ERGASHEV HUMOYUN DONTIYOR O'G'LI",
    studentId: "250481",
    group: "25-216",
    phone: "+998900000006",
    status: "Grant",
    scores: {
      academic: 16,
      attendance: 11,
      assignment: 5,
      activity: 0,
      tutor: 1,
      discipline: 4,
      penalty: -6,
      recovery: 0,
      employment: 0,
    },
    adminNotes: {
      penalty: "Davomat va topshiriqlar keskin pasaygan.",
      recovery: "",
      employment: "",
    },
  },
];

export const initialRequests: ActivityRequest[] = [
  {
    id: "REQ-001",
    studentId: "250499",
    type: "certificate",
    title: "AWS Cloud Practitioner sertifikati",
    description: "AWS xalqaro sertifikat nusxasi va qatnashuv dalili yuklandi.",
    certificateFile: createSvgFile(
      "aws-certificate.svg",
      "AWS Cloud Practitioner",
      "Rasmiy sertifikat nusxasi",
      "#0f766e",
    ),
    proofFile: createSvgFile(
      "aws-proof.svg",
      "Imtihon natijasi",
      "Sertifikatga tegishli isbotlovchi rasm",
      "#0369a1",
    ),
    status: "approved",
    approvedPoint: 6,
    adminComment: "6 ball tasdiqlandi",
    createdAt: "2026-05-05T09:10:00.000Z",
    reviewedAt: "2026-05-06T10:00:00.000Z",
    reviewedBy: "Admin User",
  },
  {
    id: "REQ-002",
    studentId: "250499",
    type: "competition",
    title: "Cyber Security tanlovi",
    description: "Tanlovda ishtirok etganini tasdiqlovchi hujjatlar.",
    certificateFile: createSvgFile(
      "competition-certificate.svg",
      "Cyber Security Tanlovi",
      "Sertifikat fayli",
      "#7c3aed",
    ),
    proofFile: createSvgFile(
      "competition-proof.svg",
      "Sahna rasmi",
      "Ishtirokni ko'rsatuvchi foto",
      "#ea580c",
    ),
    status: "pending",
    approvedPoint: null,
    adminComment: null,
    createdAt: "2026-05-18T12:30:00.000Z",
    reviewedAt: null,
    reviewedBy: null,
  },
  {
    id: "REQ-003",
    studentId: "250504",
    type: "hackathon",
    title: "University Hackathon",
    description: "Hackathonda qatnashganlik sertifikati va sahna rasmi.",
    certificateFile: createSvgFile(
      "hackathon-certificate.svg",
      "University Hackathon",
      "Sertifikat fayli",
      "#2563eb",
    ),
    proofFile: createSvgFile(
      "hackathon-proof.svg",
      "Jamoa fotosi",
      "Ishtirokni ko'rsatuvchi rasm",
      "#16a34a",
    ),
    status: "approved",
    approvedPoint: 4,
    adminComment: "4 ball tasdiqlandi",
    createdAt: "2026-04-12T08:00:00.000Z",
    reviewedAt: "2026-04-13T13:20:00.000Z",
    reviewedBy: "Admin User",
  },
  {
    id: "REQ-004",
    studentId: "250481",
    type: "volunteering",
    title: "Ko'ngillilik dasturi",
    description: "Ko'ngillilik faoliyati uchun yuborilgan ariza.",
    certificateFile: createSvgFile(
      "volunteer-certificate.svg",
      "Ko'ngillilik dasturi",
      "Sertifikat yoki tasdiqlovchi fayl",
      "#b91c1c",
    ),
    proofFile: createSvgFile(
      "volunteer-proof.svg",
      "Tadbirdan rasm",
      "Faollikni ko'rsatuvchi foto",
      "#475569",
    ),
    status: "rejected",
    approvedPoint: null,
    adminComment: "Hujjatlar yetarli emas",
    createdAt: "2026-03-28T14:15:00.000Z",
    reviewedAt: "2026-03-29T09:45:00.000Z",
    reviewedBy: "Admin User",
  },
];

export const initialLoginLogs: LoginLogEntry[] = [
  {
    id: "LOGIN-001",
    userId: "admin-1",
    fullName: "Admin User",
    role: "admin",
    timestamp: "2026-05-20T08:15:00.000Z",
  },
  {
    id: "LOGIN-002",
    userId: "teacher-1",
    fullName: "Mentor User",
    role: "teacher",
    timestamp: "2026-05-20T09:40:00.000Z",
  },
];

export const initialScoreLogs: ScoreLogEntry[] = [
  {
    id: "SCORE-001",
    changedById: "admin-1",
    changedByName: "Admin User",
    changedByRole: "admin",
    studentId: "250504",
    studentName: "GANISHEROV XALILULLOH BEKZOD O'G'LI",
    category: "activity",
    oldValue: 0,
    newValue: 4,
    timestamp: "2026-04-13T13:20:00.000Z",
  },
];

export const initialAudit: AuditEntry[] = [
  {
    id: "AUD-001",
    actorName: "Admin User",
    actorRole: "admin",
    action: "Faollik arizasi tasdiqlandi (REQ-003)",
    targetId: "250504",
    timestamp: "2026-04-13T13:20:00.000Z",
  },
  {
    id: "AUD-002",
    actorName: "Admin User",
    actorRole: "admin",
    action: "Faollik arizasi rad etildi (REQ-004)",
    targetId: "250481",
    timestamp: "2026-03-29T09:45:00.000Z",
  },
];

export const activityTypeLabels: Record<ActivityType, string> = {
  certificate: "Sertifikat",
  hackathon: "Hackathon",
  competition: "Tanlov",
  startup: "Startap",
  mentorship: "Mentorlik",
  volunteering: "Ko'ngillilik",
  soft_skills: "Soft skills",
  networking: "Networking",
  other: "Boshqa faollik",
};

export const statusLabels: Record<RequestStatus, string> = {
  pending: "Kutilmoqda",
  approved: "Tasdiqlandi",
  rejected: "Rad etildi",
};
