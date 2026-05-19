import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { activityTypeLabels, statusLabels, type ActivityType, type RequestStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/student/requests")({
  component: () => (
    <RequireRole role="student">
      <StudentRequests />
    </RequireRole>
  ),
});

const STATUS_CLASS: Record<RequestStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

function StudentRequests() {
  const { currentUser, requests, submitRequest } = useApp();
  const my = requests.filter((r) => r.studentId === currentUser?.id);

  const [type, setType] = useState<ActivityType>("certificate");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requestedPoint, setRequestedPoint] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!file) { setError("Fayl yuklang"); return; }
    if (!ALLOWED.includes(file.type)) { setError("Faqat JPG, PNG yoki PDF"); return; }
    submitRequest({
      studentId: currentUser!.id, type, title, description,
      requestedPoint,
      files: [{ name: file.name, type: file.type, url: URL.createObjectURL(file) }],
    });
    setTitle(""); setDescription(""); setRequestedPoint(1); setFile(null);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mening arizalarim</h1>

      <Card>
        <CardHeader><CardTitle>Yangi ariza yuborish</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Faollik turi</Label>
              <Select value={type} onValueChange={(v) => setType(v as ActivityType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(activityTypeLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>So‘ralayotgan ball</Label>
              <Input type="number" min={1} max={10} value={requestedPoint}
                onChange={(e) => setRequestedPoint(Number(e.target.value))} />
            </div>
            <div className="md:col-span-2">
              <Label>Sarlavha</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="md:col-span-2">
              <Label>Tavsif</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Label>Isbot fayli (JPG, PNG, PDF)</Label>
              <Input type="file" accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>
            {error && <p className="md:col-span-2 text-sm text-destructive">{error}</p>}
            <div className="md:col-span-2">
              <Button type="submit">Yuborish</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Mening arizalarim ro‘yxati</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>ID</TableHead><TableHead>Tur</TableHead><TableHead>Sarlavha</TableHead>
              <TableHead>So‘ralgan</TableHead><TableHead>Berilgan</TableHead>
              <TableHead>Holat</TableHead><TableHead>Izoh</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {my.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Hozircha arizalar yo‘q</TableCell></TableRow>}
              {my.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{r.id}</TableCell>
                  <TableCell>{activityTypeLabels[r.type]}</TableCell>
                  <TableCell>{r.title}</TableCell>
                  <TableCell>{r.requestedPoint}</TableCell>
                  <TableCell>{r.approvedPoint ?? "—"}</TableCell>
                  <TableCell><Badge className={STATUS_CLASS[r.status]}>{statusLabels[r.status]}</Badge></TableCell>
                  <TableCell className="text-xs">{r.adminComment ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
