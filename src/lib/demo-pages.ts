export type DemoPageVariant = "dashboard" | "table" | "cards" | "profile";

export interface DemoPageConfig {
  title: string;
  description: string;
  variant?: DemoPageVariant;
  columns?: string[];
  cardLabels?: string[];
  note?: string;
}

export const adminPages = {
  dashboard: { title: "Boshqaruv paneli", description: "" },
  students: { title: "Talabalar", description: "" },
  activityRequests: { title: "Faollik arizalari", description: "" },
  penalties: { title: "Jarimalar", description: "" },
  recovery: { title: "Tiklash ballari", description: "" },
  employment: { title: "Bandlik bonusi", description: "" },
  riskMonitoring: { title: "Student Log Track", description: "" },
} satisfies Record<string, DemoPageConfig>;

export const teacherPages = {
  groups: { title: "Mening guruhlarim", description: "" },
} satisfies Record<string, DemoPageConfig>;

export const tutorPages = {
  dashboard: { title: "Boshqaruv paneli", description: "" },
  students: { title: "Barcha talabalar", description: "" },
} satisfies Record<string, DemoPageConfig>;

export const studentPages = {
  activityRequests: { title: "Faollik arizalari", description: "" },
  newRequest: { title: "Yangi ariza yuborish", description: "" },
  profile: { title: "Profil", description: "" },
} satisfies Record<string, DemoPageConfig>;
