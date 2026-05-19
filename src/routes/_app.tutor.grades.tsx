import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/tutor/grades")({
  component: () => (
    <RequireRole role="tutor">
      <TutorGrades />
    </RequireRole>
  ),
});

const AREAS = [
  "Korporativ madaniyat va etika",
  "Ijtimoiy va ma’naviy faollik",
  "Soft skills va shaxsiy rivojlanish",
  "Mas’uliyat va tyutor bilan muloqot",
  "Yotoqxona va universitet hayoti",
];

function TutorGrades() {
  const { students, updateSpecificScore } = useApp();
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  const save = (id: string) => {
    const v = drafts[id];
    if (v == null || v < 0 || v > 5) { toast.error("Tyutor bali 0–5 oralig‘ida"); return; }
    updateSpecificScore(id, "tutor", v);
    toast.success("Tyutor bali saqlandi");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tyutor baholari</h1>
      <Card>
        <CardHeader><CardTitle>Baholash sohalari</CardTitle></CardHeader>
        <CardContent>
          <ul className="list-disc pl-6 text-sm space-y-1">{AREAS.map((a) => <li key={a}>{a}</li>)}</ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Talabalarni baholash</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead><TableHead>Joriy</TableHead>
              <TableHead>Yangi (0–5)</TableHead><TableHead>Izoh</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.fullName}</TableCell>
                  <TableCell>{s.group}</TableCell>
                  <TableCell>{s.scores.tutor}</TableCell>
                  <TableCell>
                    <Input type="number" min={0} max={5} className="w-24"
                      value={drafts[s.id] ?? s.scores.tutor}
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
