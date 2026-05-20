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
  dashboard: {
    title: "Boshqaruv paneli",
    description: "Bu sahifada grant monitoring tizimining umumiy ko'rsatkichlari va asosiy bo'limlari jamlanadi.",
    variant: "dashboard",
    columns: ["Bo'lim", "Holat", "Mas'ul", "Yangilanish vaqti"],
    cardLabels: ["Talabalar soni", "Aktiv monitoring", "Kutilayotgan bo'limlar", "Demo holat"],
  },
  students: {
    title: "Talabalar",
    description: "Bu sahifada talabalar ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Guruh", "Holat", "Izoh"],
  },
  groups: {
    title: "Guruhlar",
    description: "Bu sahifada guruhlar kesimidagi ma'lumotlar ko'rsatiladi.",
    variant: "table",
    columns: ["Guruh", "Yo'nalish", "Talabalar soni", "Kurator"],
  },
  mentors: {
    title: "Mentorlar",
    description: "Bu sahifada mentorlar ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Mentor", "Fan yo'nalishi", "Biriktirilgan guruh", "Holat"],
  },
  tutors: {
    title: "Tyutorlar",
    description: "Bu sahifada tyutorlar bo'yicha ma'lumotlar ko'rsatiladi.",
    variant: "table",
    columns: ["Tyutor", "Mas'ul guruhlar", "Monitoring holati", "Izoh"],
  },
  academic: {
    title: "Akademik natijalar",
    description: "Bu sahifada akademik ko'rsatkichlar keyingi bosqichda ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Fan", "Davr", "Natija"],
  },
  attendance: {
    title: "Davomat",
    description: "Bu sahifada davomat bo'yicha monitoring ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Guruh", "Davomat", "Oxirgi yangilanish"],
  },
  assignments: {
    title: "Topshiriqlar",
    description: "Bu sahifada topshiriqlar bo'yicha umumiy ko'rinish joylashadi.",
    variant: "table",
    columns: ["Topshiriq", "Fan", "Muddat", "Holat"],
  },
  activityRequests: {
    title: "Faollik arizalari",
    description: "Bu sahifada talabalar yuborgan faollik arizalari ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Ariza", "Talaba", "Yo'nalish", "Holat"],
  },
  discipline: {
    title: "Intizom",
    description: "Bu sahifada intizomiy holatlar bo'yicha demo ma'lumotlar joylashadi.",
    variant: "table",
    columns: ["Talaba", "Holat", "Daraja", "Izoh"],
  },
  penalties: {
    title: "Jarimalar",
    description: "Bu sahifada jarima yozuvlari keyingi bosqichda to'ldiriladi.",
    variant: "table",
    columns: ["Talaba", "Sabab", "Ball ta'siri", "Sana"],
  },
  recovery: {
    title: "Tiklash ballari",
    description: "Bu sahifada tiklash ballari bo'yicha yozuvlar ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Sabab", "Ball", "Holat"],
  },
  employment: {
    title: "Bandlik bonusi",
    description: "Bu sahifada bandlik bonusi bo'yicha demo yozuvlar ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Ish joyi", "Bonus", "Tasdiq holati"],
  },
  ranking: {
    title: "Grant reytingi",
    description: "Bu sahifada grant reytingi jadvali joylashadi.",
    variant: "table",
    columns: ["O'rin", "Talaba", "Umumiy ko'rsatkich", "Status"],
  },
  riskMonitoring: {
    title: "Risk monitoring",
    description: "Bu sahifada grantni yo'qotish xavfi bo'lgan talabalar monitoringi ko'rsatiladi.",
    variant: "dashboard",
    columns: ["Talaba", "Risk darajasi", "Asosiy omil", "Mas'ul"],
    cardLabels: ["Yuqori risk", "O'rta risk", "Past risk", "Kuzatuv rejasi"],
  },
  reports: {
    title: "Hisobotlar",
    description: "Bu sahifada hisobotlar bo'yicha demo bloklar joylashadi.",
    variant: "cards",
    cardLabels: ["Oylik hisobot", "Reyting hisobot", "Risk hisobot", "Eksport bloki"],
  },
  settings: {
    title: "Sozlamalar",
    description: "Bu sahifada tizim sozlamalari keyingi bosqichda to'ldiriladi.",
    variant: "cards",
    cardLabels: ["Rol sozlamalari", "Ko'rsatkichlar", "Integratsiyalar", "Bildirishnomalar"],
  },
  auditLog: {
    title: "Audit log",
    description: "Bu sahifada tizimdagi muhim harakatlar jurnali ko'rsatiladi.",
    variant: "table",
    columns: ["Foydalanuvchi", "Harakat", "Bo'lim", "Vaqt"],
  },
} satisfies Record<string, DemoPageConfig>;

export const studentPages = {
  dashboard: {
    title: "Mening grant holatim",
    description: "Bu sahifada talabaning grant holati va umumiy ko'rinishi keyingi bosqichda ko'rsatiladi.",
    variant: "dashboard",
    columns: ["Ko'rsatkich", "Joriy holat", "Izoh", "Yangilanish"],
    cardLabels: ["Grant holati", "Joriy ball", "Faollik holati", "Monitoring"],
  },
  scores: {
    title: "Ballarim",
    description: "Bu sahifada talabaning ballari bo'limlar kesimida ko'rsatiladi.",
    variant: "table",
    columns: ["Ko'rsatkich", "Ball", "Izoh", "Yangilanish"],
  },
  activityRequests: {
    title: "Faollik arizalarim",
    description: "Bu sahifada yuborilgan faollik arizalari holati ko'rsatiladi.",
    variant: "table",
    columns: ["Ariza", "Kategoriya", "Holat", "Sana"],
  },
  newRequest: {
    title: "Yangi ariza yuborish",
    description: "Bu sahifada yangi ariza formasi keyingi bosqichda joylashtiriladi.",
    variant: "cards",
    cardLabels: ["Asosiy ma'lumot", "Hujjatlar", "Tasdiqlash", "Yuborish bloki"],
  },
  attendance: {
    title: "Davomat",
    description: "Bu sahifada talabaning davomat ko'rsatkichlari joylashadi.",
    variant: "table",
    columns: ["Sana", "Dars", "Holat", "Izoh"],
  },
  assignments: {
    title: "Topshiriqlar",
    description: "Bu sahifada topshiriqlar bo'yicha demo ro'yxat ko'rsatiladi.",
    variant: "table",
    columns: ["Topshiriq", "Fan", "Muddat", "Holat"],
  },
  notifications: {
    title: "Bildirishnomalar",
    description: "Bu sahifada talabaga tegishli xabarnomalar ko'rsatiladi.",
    variant: "cards",
    cardLabels: ["Yangi xabar", "Ariza yangilanishi", "Grant eslatmasi", "Tizim ogohlantirishi"],
  },
  profile: {
    title: "Profil",
    description: "Bu sahifada talaba profili va shaxsiy ma'lumotlar joylashadi.",
    variant: "profile",
    cardLabels: ["Shaxsiy ma'lumotlar", "Aloqa", "Ta'lim", "Grant ma'lumoti"],
  },
} satisfies Record<string, DemoPageConfig>;

export const teacherPages = {
  dashboard: {
    title: "Boshqaruv paneli",
    description: "Bu sahifada o'qituvchi uchun asosiy ko'rsatkichlar va guruhlar bo'yicha qisqa ko'rinish ko'rsatiladi.",
    variant: "dashboard",
    columns: ["Bo'lim", "Holat", "Mas'ul guruh", "Yangilanish"],
    cardLabels: ["Faol guruhlar", "Baholash oynasi", "Topshiriqlar", "Izohlar"],
  },
  groups: {
    title: "Mening guruhlarim",
    description: "Bu sahifada o'qituvchiga biriktirilgan guruhlar ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Guruh", "Yo'nalish", "Talabalar soni", "Holat"],
  },
  students: {
    title: "Talabalar ro'yxati",
    description: "Bu sahifada o'qituvchi kuzatadigan talabalar ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Guruh", "Fan", "Holat"],
  },
  monthlyScores: {
    title: "Oylik baho kiritish",
    description: "Bu sahifada oylik baholar bo'yicha forma va jadval keyingi bosqichda to'ldiriladi.",
    variant: "table",
    columns: ["Talaba", "Oy", "Baho", "Holat"],
  },
  assignmentScores: {
    title: "Topshiriq baholari",
    description: "Bu sahifada topshiriq natijalari bo'yicha demo jadval joylashadi.",
    variant: "table",
    columns: ["Talaba", "Topshiriq", "Natija", "Izoh"],
  },
  comments: {
    title: "Izohlar",
    description: "Bu sahifada talabalar bo'yicha izohlar va eslatmalar saqlanadi.",
    variant: "cards",
    cardLabels: ["Akademik izoh", "Davomat eslatmasi", "Rivojlanish nuqtasi", "Ichki qayd"],
  },
  profile: {
    title: "Profil",
    description: "Bu sahifada o'qituvchi profili ko'rsatiladi.",
    variant: "profile",
    cardLabels: ["Asosiy ma'lumot", "Fan yo'nalishi", "Aloqa", "Biriktirilgan guruhlar"],
  },
} satisfies Record<string, DemoPageConfig>;

export const tutorPages = {
  dashboard: {
    title: "Boshqaruv paneli",
    description: "Bu sahifada tyutor uchun asosiy monitoring ko'rsatkichlari ko'rsatiladi.",
    variant: "dashboard",
    columns: ["Bo'lim", "Holat", "Mas'ul guruh", "Yangilanish"],
    cardLabels: ["Talabalar", "Ijtimoiy faollik", "Mas'uliyat", "Kuzatuv yozuvlari"],
  },
  students: {
    title: "Talabalar",
    description: "Bu sahifada tyutor kuzatadigan talabalar ro'yxati ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Guruh", "Holat", "Izoh"],
  },
  tutorScores: {
    title: "Tyutor bahosi",
    description: "Bu sahifada tyutor baholash bo'limi keyingi bosqichda to'ldiriladi.",
    variant: "table",
    columns: ["Talaba", "Ko'rsatkich", "Baho", "Izoh"],
  },
  socialActivity: {
    title: "Ijtimoiy faollik",
    description: "Bu sahifada ijtimoiy faollik bo'yicha yozuvlar ko'rsatiladi.",
    variant: "table",
    columns: ["Talaba", "Faollik turi", "Holat", "Izoh"],
  },
  responsibility: {
    title: "Mas'uliyat",
    description: "Bu sahifada mas'uliyat va intizomga oid ko'rsatkichlar joylashadi.",
    variant: "cards",
    cardLabels: ["Mas'uliyat bloki", "Davomat eslatmasi", "Tarbiyaviy qayd", "Kuzatuv rejasi"],
  },
  comments: {
    title: "Izohlar",
    description: "Bu sahifada tyutorning ichki izohlari ko'rsatiladi.",
    variant: "cards",
    cardLabels: ["Talaba izohi", "Guruh qaydi", "Risk eslatmasi", "Ichki xabar"],
  },
  profile: {
    title: "Profil",
    description: "Bu sahifada tyutor profili ko'rsatiladi.",
    variant: "profile",
    cardLabels: ["Asosiy ma'lumot", "Mas'ul guruhlar", "Aloqa", "Monitoring zonasi"],
  },
} satisfies Record<string, DemoPageConfig>;
