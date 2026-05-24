import type { LucideIcon } from "lucide-react";
import {
  BriefcaseBusiness,
  FileBadge2,
  FileClock,
  LayoutDashboard,
  RefreshCcw,
  ScrollText,
  ShieldBan,
  UserRound,
  Users,
} from "lucide-react";

export type Role = "admin" | "student" | "teacher" | "tutor";

export interface DemoUser {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  role: Role;
  group?: string;
  assignedGroups?: string[];
  status?: string;
}

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const demoUsers: DemoUser[] = [
  {
    id: "admin-1",
    fullName: "Admin User",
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
    fullName: "Tutor User",
    phone: "+998900000003",
    password: "123456",
    role: "tutor",
    assignedGroups: ["25-216"],
  },
  {
    id: "250499",
    fullName: "SHOSALIMOV SHOBDULAZIZ DONTIYOROVICH",
    phone: "+998900000004",
    password: "123456",
    role: "student",
    group: "25-216",
    status: "Grant",
  },
  {
    id: "250504",
    fullName: "GANISHEROV XALILULLOH BEKZOD O'G'LI",
    phone: "+998900000005",
    password: "123456",
    role: "student",
    group: "25-203",
    status: "Grant",
  },
  {
    id: "250481",
    fullName: "ERGASHEV HUMOYUN DONTIYOR O'G'LI",
    phone: "+998900000006",
    password: "123456",
    role: "student",
    group: "25-216",
    status: "Grant",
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
  student: "/student/profile",
  teacher: "/teacher/groups",
  tutor: "/tutor/dashboard",
};

export function getRoleHome(role: Role): string {
  return roleHomes[role];
}

export const navigationByRole: Record<Role, NavItem[]> = {
  admin: [
    { to: "/admin/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
    { to: "/admin/students", label: "Talabalar", icon: Users },
    { to: "/admin/activity-requests", label: "Faollik arizalari", icon: FileClock },
    { to: "/admin/risk-monitoring", label: "Log track", icon: ScrollText },
  ],
  student: [
    { to: "/student/profile", label: "Profil", icon: UserRound },
    { to: "/student/new-request", label: "Yangi ariza yuborish", icon: FileBadge2 },
    { to: "/student/activity-requests", label: "Mening arizalarim", icon: FileClock },
  ],
  teacher: [{ to: "/teacher/groups", label: "Mening guruhlarim", icon: LayoutDashboard }],
  tutor: [{ to: "/tutor/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard }],
};

export function getUserInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
