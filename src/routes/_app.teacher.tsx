import { createFileRoute, Link } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_app/teacher")({
  component: () => (
    <RequireRole role="teacher">
      <TeacherDashboard />
    </RequireRole>
  ),
});

function TeacherDashboard() {
  const { students } = useApp();
  const groups = Array.from(new Set(students.map((s) => s.group)));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mening guruhlarim</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {groups.map((g) => (
          <Card key={g}>
            <CardHeader><CardTitle>{g}</CardTitle></CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{students.filter((s) => s.group === g).length}</div>
              <div className="text-sm text-muted-foreground">talaba</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Talabalar ro‘yxati</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead><TableHead>Topshiriq bali</TableHead><TableHead>Amal</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.fullName}</TableCell>
                  <TableCell>{s.group}</TableCell>
                  <TableCell>{s.scores.assignment} / 15</TableCell>
                  <TableCell><Link className="text-primary hover:underline text-sm" to="/teacher/grades">Baho kiritish →</Link></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
