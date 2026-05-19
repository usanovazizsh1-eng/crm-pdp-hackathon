import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/teacher/grades")({
  component: () => (
    <RequireRole role="teacher">
      <Grades />
    </RequireRole>
  ),
});

function Grades() {
  const { students, updateSpecificScore } = useApp();
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  const save = (id: string) => {
    const v = drafts[id];
    if (v == null || v < 1 || v > 15) { toast.error("Ball 1 dan 15 gacha bo‘lishi kerak"); return; }
    updateSpecificScore(id, "assignment", v);
    toast.success("Topshiriq bali saqlandi");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Oylik topshiriq baholari (1–15)</h1>
      <Card>
        <CardHeader><CardTitle>Talabalar</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead>
              <TableHead>Joriy</TableHead><TableHead>Yangi ball</TableHead>
              <TableHead>Izoh</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.fullName}</TableCell>
                  <TableCell>{s.group}</TableCell>
                  <TableCell>{s.scores.assignment}</TableCell>
                  <TableCell>
                    <Input type="number" min={1} max={15} className="w-24"
                      value={drafts[s.id] ?? s.scores.assignment}
                      onChange={(e) => setDrafts({ ...drafts, [s.id]: Number(e.target.value) })} />
                  </TableCell>
                  <TableCell>
                    <Textarea rows={1} className="min-h-9" value={comments[s.id] ?? ""}
                      onChange={(e) => setComments({ ...comments, [s.id]: e.target.value })} />
                  </TableCell>
                  <TableCell><Button size="sm" onClick={() => save(s.id)}>Saqlash</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
