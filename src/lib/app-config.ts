import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookCheck,
  BookOpenText,
  BriefcaseBusiness,
  Building2,
  ChartColumnIncreasing,
  ClipboardList,
  FileBadge2,
  FileClock,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  NotebookPen,
  OctagonAlert,
  RefreshCcw,
  ScrollText,
  Settings2,
  ShieldAlert,
  ShieldBan,
  Trophy,
  UserRound,
  UserRoundCheck,
  Users,
  UsersRound,
} from "lucide-react";

export type Role = "admin" | "student" | "teacher" | "tutor";

export interface DemoUser {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  role: Role;
  assignedGroups?: string[];
}

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const demoUsers: DemoUser[] = [
  {
    id: "admin-1",
    fullName: "Dilshod Karimov",
    phone: "+998900000001",
    password: "123456",
    role: "admin",
  },
  {
    id: "teacher-1",
    fullName: "Mentor User",
    phone: "+998900000002",
    password: "123456",
    role: "teacher",
    assignedGroups: ["25-216", "25-203"],
  },
  {
    id: "tutor-1",
    fullName: "Madina Yo'ldosheva",
    phone: "+998900000003",
    password: "123456",
    role: "tutor",
  },
  {
    id: "student-1",
    fullName: "Javohir Rahmonov",
    phone: "+998900000004",
    password: "123456",
    role: "student",
  },
];

export const roleLabels: Record<Role, string> = {
  admin: "Administrator",
  student: "Talaba",
  teacher: "O'qituvchi",
  tutor: "Tyutor",
};

export const roleHomes: Record<Role, string> = {
  admin: "/admin/dashboard",
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  tutor: "/tutor/dashboard",
};

export function getRoleHome(role: Role): string {
  return roleHomes[role];
}

export const navigationByRole: Record<Role, NavItem[]> = {
  admin: [
    { to: "/admin/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
    { to: "/admin/students", label: "Talabalar", icon: Users },
    { to: "/admin/groups", label: "Guruhlar", icon: UsersRound },
    { to: "/admin/mentors", label: "Mentorlar", icon: GraduationCap },
    { to: "/admin/tutors", label: "Tyutorlar", icon: UserRoundCheck },
    { to: "/admin/academic", label: "Akademik natijalar", icon: BookOpenText },
    { to: "/admin/attendance", label: "Davomat", icon: ClipboardList },
    { to: "/admin/assignments", label: "Topshiriqlar", icon: NotebookPen },
    { to: "/admin/activity-requests", label: "Faollik arizalari", icon: FileClock },
    { to: "/admin/discipline", label: "Intizom", icon: ShieldAlert },
    { to: "/admin/penalties", label: "Jarimalar", icon: ShieldBan },
    { to: "/admin/recovery", label: "Tiklash ballari", icon: RefreshCcw },
    { to: "/admin/employment", label: "Bandlik bonusi", icon: BriefcaseBusiness },
    { to: "/admin/ranking", label: "Grant reytingi", icon: Trophy },
    { to: "/admin/risk-monitoring", label: "Risk monitoring", icon: OctagonAlert },
    { to: "/admin/reports", label: "Hisobotlar", icon: BarChart3 },
    { to: "/admin/settings", label: "Sozlamalar", icon: Settings2 },
    { to: "/admin/audit-log", label: "Audit log", icon: ScrollText },
  ],
  student: [
    { to: "/student/dashboard", label: "Mening grant holatim", icon: LayoutDashboard },
    { to: "/student/scores", label: "Ballarim", icon: ChartColumnIncreasing },
    { to: "/student/activity-requests", label: "Faollik arizalarim", icon: FileBadge2 },
    { to: "/student/new-request", label: "Yangi ariza yuborish", icon: NotebookPen },
    { to: "/student/attendance", label: "Davomat", icon: ClipboardList },
    { to: "/student/assignments", label: "Topshiriqlar", icon: ListChecks },
    { to: "/student/notifications", label: "Bildirishnomalar", icon: Bell },
    { to: "/student/profile", label: "Profil", icon: UserRound },
  ],
  teacher: [
    { to: "/teacher/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
    { to: "/teacher/groups", label: "Mening guruhlarim", icon: UsersRound },
    { to: "/teacher/students", label: "Talabalar ro'yxati", icon: Users },
    { to: "/teacher/monthly-scores", label: "Oylik baho kiritish", icon: BookCheck },
    { to: "/teacher/assignment-scores", label: "Topshiriq baholari", icon: NotebookPen },
    { to: "/teacher/comments", label: "Izohlar", icon: MessageSquareText },
    { to: "/teacher/profile", label: "Profil", icon: UserRound },
  ],
  tutor: [
    { to: "/tutor/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
    { to: "/tutor/students", label: "Talabalar", icon: Users },
    { to: "/tutor/tutor-scores", label: "Tyutor bahosi", icon: ChartColumnIncreasing },
    { to: "/tutor/social-activity", label: "Ijtimoiy faollik", icon: Trophy },
    { to: "/tutor/responsibility", label: "Mas'uliyat", icon: ShieldAlert },
    { to: "/tutor/comments", label: "Izohlar", icon: MessageSquareText },
    { to: "/tutor/profile", label: "Profil", icon: Building2 },
  ],
};

export function getUserInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
