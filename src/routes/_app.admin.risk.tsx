import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RiskBadge } from "@/components/score-view";
import { calculateFinalScore } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin/risk")({
  component: () => (
    <RequireRole role="admin">
      <Risk />
    </RequireRole>
  ),
});

function Risk() {
  const { students } = useApp();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Risk monitoring</h1>
      <Card><CardContent className="pt-6">
        <Table>
          <TableHeader><TableRow>
            <TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead>
            <TableHead>Umumiy ball</TableHead><TableHead>Risk</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {students.map((s) => {
              const f = calculateFinalScore(s);
              return (
                <TableRow key={s.id}>
                  <TableCell>{s.fullName}</TableCell>
                  <TableCell>{s.group}</TableCell>
                  <TableCell className="font-semibold">{f}</TableCell>
                  <TableCell><RiskBadge score={f} /></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
