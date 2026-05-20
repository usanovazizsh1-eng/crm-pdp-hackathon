export interface TeacherStudent {
  id: string;
  fullName: string;
  studentId: string;
  group: string;
}

export interface MonthlyScore {
  id: string;
  teacherId: string;
  studentId: string;
  group: string;
  month: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface MonthlyScoreInput {
  studentId: string;
  group: string;
  month: string;
  score: number;
  comment: string;
}

export const monthOptions = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
] as const;

export const TEACHER_SCORE_STORAGE_KEY = "pdp.teacher.monthlyScores";
export const TEACHER_GROUP_FILTER_KEY = "pdp.teacher.groupFilter";

export const teacherStudentsMock: TeacherStudent[] = [
  {
    id: "250499",
    fullName: "SHOSALIMOV SHOBDULAZIZ DONTIYOROVICH",
    studentId: "250499",
    group: "25-216",
  },
  {
    id: "250504",
    fullName: "GANISHEROV XALILULLOH BEKZOD O‘G‘LI",
    studentId: "250504",
    group: "25-203",
  },
  {
    id: "250481",
    fullName: "ERGASHEV HUMOYUN DONTIYOR O‘G‘LI",
    studentId: "250481",
    group: "25-216",
  },
];

export const initialMonthlyScores: MonthlyScore[] = [
  {
    id: "score-1",
    teacherId: "teacher-1",
    studentId: "250499",
    group: "25-216",
    month: "Yanvar",
    score: 13,
    comment: "Topshiriqlarni vaqtida bajardi",
    createdAt: "2026-01-15",
  },
];
