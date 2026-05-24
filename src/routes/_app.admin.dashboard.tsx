import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { RequireRole } from "@/components/RequireRole";
import { RiskBadge } from "@/components/score-view";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { calculateFinalScore, getEligibility, getRiskLevel } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin/dashboard")({
  component: AdminDashboardPage,
});

const pieColors = ["#dc2626", "#f59e0b", "#16a34a"];

function formatNumber(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(".", ",");
}

function formatPercent(score: number, max: number) {
  return `${formatNumber((score / max) * 100)}%`;
}

function AdminDashboardPage() {
  const { students, activityRequests } = useApp();

  const grantEligibleCount = students.filter((student) => getEligibility(calculateFinalScore(student)).eligible).length;
  const pendingRequestsCount = activityRequests.filter((request) => request.status === "pending").length;

  const riskData = [
    {
      name: "Yuqori",
      value: students.filter((student) => getRiskLevel(calculateFinalScore(student)) === "high").length,
    },
    {
      name: "O'rtacha",
      value: students.filter((student) => getRiskLevel(calculateFinalScore(student)) === "medium").length,
    },
    {
      name: "Past",
      value: students.filter((student) => getRiskLevel(calculateFinalScore(student)) === "low").length,
    },
  ];

  const grantData = [
    {
      name: "Grantga loyiq",
      value: grantEligibleCount,
    },
    {
      name: "Yana ball kerak",
      value: students.length - grantEligibleCount,
    },
  ];

  return (
    <RequireRole role="admin">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Administrator
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Boshqaruv paneli
          </h1>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <StatCard title="Jami talabalar" value={String(students.length)} />
          <StatCard title="Kutilayotgan arizalar" value={String(pendingRequestsCount)} />
          <StatCard title="Grantga loyiq talabalar" value={String(grantEligibleCount)} />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
            <CardHeader>
              <CardTitle>Risk darajalari bo'yicha taqsimot</CardTitle>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskData} dataKey="value" nameKey="name" outerRadius={110} innerRadius={54}>
                    {riskData.map((item, index) => (
                      <Cell key={item.name} fill={pieColors[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
            <CardHeader>
              <CardTitle>Grant statusi</CardTitle>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={grantData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#0f172a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="overflow-hidden rounded-[18px] border border-border/70 bg-card/95 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/35 hover:bg-muted/35">
                <TableHead rowSpan={2} className="min-w-12 align-middle text-center">
                  №
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[260px] align-middle">
                  Student Name
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[92px] align-middle">
                  Group
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[110px] align-middle">
                  Student ID
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[110px] align-middle text-center">
                  Status
                </TableHead>
                <TableHead colSpan={2} className="text-center">
                  Academic
                </TableHead>
                <TableHead colSpan={2} className="text-center">
                  Attendance
                </TableHead>
                <TableHead colSpan={2} className="text-center">
                  Assignment
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[88px] align-middle text-center">
                  Activity
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[72px] align-middle text-center">
                  Tutor
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[90px] align-middle text-center">
                  Discipline
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[80px] align-middle text-center">
                  Total
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[82px] align-middle text-center">
                  Penalty
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[92px] align-middle text-center">
                  Recovery
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[98px] align-middle text-center">
                  Employment
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[92px] align-middle text-center">
                  Final Score
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[210px] align-middle">
                  Holat
                </TableHead>
                <TableHead rowSpan={2} className="min-w-[110px] align-middle text-center">
                  Risk
                </TableHead>
              </TableRow>
              <TableRow className="bg-muted/15 hover:bg-muted/15">
                <TableHead className="text-center">%</TableHead>
                <TableHead className="text-center">Ball</TableHead>
                <TableHead className="text-center">%</TableHead>
                <TableHead className="text-center">Ball</TableHead>
                <TableHead className="text-center">%</TableHead>
                <TableHead className="text-center">Ball</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student, index) => {
                const totalScore =
                  student.scores.academic +
                  student.scores.attendance +
                  student.scores.assignment +
                  student.scores.activity +
                  student.scores.tutor +
                  student.scores.discipline;
                const finalScore = calculateFinalScore(student);
                const eligibility = getEligibility(finalScore);

                return (
                  <TableRow key={student.id}>
                    <TableCell className="text-center">{index + 1}</TableCell>
                    <TableCell className="font-medium">{student.fullName}</TableCell>
                    <TableCell>{student.group}</TableCell>
                    <TableCell>{student.studentId}</TableCell>
                    <TableCell className="text-center">
                      <Badge className="pointer-events-none rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-none">
                        {student.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{formatPercent(student.scores.academic, 40)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.academic)}</TableCell>
                    <TableCell className="text-center">{formatPercent(student.scores.attendance, 20)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.attendance)}</TableCell>
                    <TableCell className="text-center">{formatPercent(student.scores.assignment, 15)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.assignment)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.activity)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.tutor)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.discipline)}</TableCell>
                    <TableCell className="text-center">{formatNumber(totalScore)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.penalty)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.recovery)}</TableCell>
                    <TableCell className="text-center">{formatNumber(student.scores.employment)}</TableCell>
                    <TableCell className="text-center font-semibold">{formatNumber(finalScore)}</TableCell>
                    <TableCell>{eligibility.label}</TableCell>
                    <TableCell className="text-center">
                      <RiskBadge score={finalScore} className="justify-center" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </RequireRole>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card className="rounded-[20px] border-border/70 bg-card/95 shadow-sm">
      <CardContent className="p-6">
        <div className="text-sm text-muted-foreground">{title}</div>
        <div className="mt-3 text-4xl font-semibold text-foreground">{value}</div>
      </CardContent>
    </Card>
  );
}
