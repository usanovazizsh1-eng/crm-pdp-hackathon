import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { calculateFinalScore, getEligibility } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin/ranking")({
  component: () => (
    <RequireRole role="admin">
      <Ranking />
    </RequireRole>
  ),
});

function Ranking() {
  const { students } = useApp();
  const ranked = [...students].map((s) => ({ s, f: calculateFinalScore(s) })).sort((a, b) => b.f - a.f);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Grant reytingi</h1>
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader><TableRow>
              <TableHead>#</TableHead><TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead>
              <TableHead>Umumiy ball</TableHead><TableHead>Grant holati</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {ranked.map(({ s, f }, i) => {
                const e = getEligibility(f);
                return (
                  <TableRow key={s.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{s.fullName}</TableCell>
                    <TableCell>{s.group}</TableCell>
                    <TableCell className="font-semibold">{f}</TableCell>
                    <TableCell>
                      {e.eligible
                        ? <Badge className="bg-green-100 text-green-800">Grantga loyiq</Badge>
                        : <span className="text-sm text-muted-foreground">{e.label}</span>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
