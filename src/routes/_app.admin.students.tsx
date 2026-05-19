import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StudentScoreView, RiskBadge } from "@/components/score-view";
import { calculateFinalScore, CATEGORY_LIMITS, categoryLabels, type Category } from "@/lib/scoring";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/admin/students")({
  component: () => (
    <RequireRole role="admin">
      <AdminStudents />
    </RequireRole>
  ),
});

function AdminStudents() {
  const { students, updateSpecificScore } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  const editing = students.find((s) => s.id === openId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Talabalar</h1>
      <Card>
        <CardHeader><CardTitle>Talabalar ro‘yxati</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>ID</TableHead><TableHead>F.I.SH</TableHead><TableHead>Guruh</TableHead>
              <TableHead>Umumiy ball</TableHead><TableHead>Risk</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {students.map((s) => {
                const f = calculateFinalScore(s);
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.studentId}</TableCell>
                    <TableCell>{s.fullName}</TableCell>
                    <TableCell>{s.group}</TableCell>
                    <TableCell className="font-semibold">{f}</TableCell>
                    <TableCell><RiskBadge score={f} /></TableCell>
                    <TableCell><Button size="sm" variant="outline" onClick={() => setOpenId(s.id)}>Ko‘rish</Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {editing && (
            <>
              <DialogHeader><DialogTitle>{editing.fullName}</DialogTitle></DialogHeader>
              <StudentScoreView student={editing} />
              <Card>
                <CardHeader><CardTitle>Ballarni tahrirlash</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {(Object.keys(CATEGORY_LIMITS) as Category[]).map((c) => {
                    const { min, max } = CATEGORY_LIMITS[c];
                    return (
                      <div key={c} className="flex items-center gap-2">
                        <label className="text-sm w-32">{categoryLabels[c]}</label>
                        <Input type="number" min={min} max={max} defaultValue={editing.scores[c]}
                          onBlur={(e) => {
                            const v = Number(e.target.value);
                            updateSpecificScore(editing.id, c, v);
                            toast.success(`${categoryLabels[c]} yangilandi`);
                          }} />
                        <span className="text-xs text-muted-foreground w-20">({min} … {max})</span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
              <p className="text-xs text-muted-foreground">Eslatma: Umumiy ball avtomatik hisoblanadi va qo‘lda o‘zgartirib bo‘lmaydi.</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
