import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_app/admin/audit")({
  component: () => (
    <RequireRole role="admin">
      <Audit />
    </RequireRole>
  ),
});

function Audit() {
  const { audit } = useApp();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Audit log</h1>
      <Card><CardContent className="pt-6">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Vaqt</TableHead><TableHead>Kim</TableHead>
            <TableHead>Amal</TableHead><TableHead>Obyekt</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {audit.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="text-xs text-muted-foreground">{a.at}</TableCell>
                <TableCell>{a.who}</TableCell>
                <TableCell>{a.action}</TableCell>
                <TableCell className="font-mono text-xs">{a.target}</TableCell>
              </TableRow>
            ))}
            {audit.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Yozuvlar yo‘q</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
