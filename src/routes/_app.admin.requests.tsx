import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireRole } from "@/components/RequireRole";
import { useApp } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { activityTypeLabels, statusLabels, type RequestStatus } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/admin/requests")({
  component: () => (
    <RequireRole role="admin">
      <AdminRequests />
    </RequireRole>
  ),
});

const STATUS_CLASS: Record<RequestStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

function AdminRequests() {
  const { requests, students, approveRequest, rejectRequest } = useApp();
  const [points, setPoints] = useState<Record<string, number>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const nameOf = (id: string) => students.find((s) => s.id === id)?.fullName ?? id;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Faollik arizalari</h1>
      <Card>
        <CardHeader><CardTitle>Barcha arizalar</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {nameOf(r.studentId)} • {activityTypeLabels[r.type]} • {r.createdAt}
                  </div>
                  <div className="text-sm mt-1">{r.description}</div>
                </div>
                <Badge className={STATUS_CLASS[r.status]}>{statusLabels[r.status]}</Badge>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Isbot fayl: </span>
                {r.files.map((f) => (
                  <a key={f.name} href={f.url} target="_blank" rel="noreferrer" className="text-primary hover:underline mr-3">{f.name}</a>
                ))}
              </div>
              {r.status === "pending" && (
                <div className="grid gap-3 md:grid-cols-2 pt-2 border-t">
                  <div className="flex gap-2 items-center">
                    <Input type="number" min={0} max={10} placeholder="Ball"
                      defaultValue={r.requestedPoint}
                      onChange={(e) => setPoints({ ...points, [r.id]: Number(e.target.value) })} />
                    <Button onClick={() => {
                      const p = points[r.id] ?? r.requestedPoint;
                      approveRequest(r.id, p);
                      toast.success("Ariza tasdiqlandi");
                    }}>Tasdiqlash</Button>
                  </div>
                  <div className="flex gap-2 items-center">
                    <Textarea rows={1} className="min-h-9" placeholder="Rad etish sababi"
                      value={reasons[r.id] ?? ""}
                      onChange={(e) => setReasons({ ...reasons, [r.id]: e.target.value })} />
                    <Button variant="destructive" onClick={() => {
                      const reason = (reasons[r.id] ?? "").trim();
                      if (!reason) { toast.error("Rad etish uchun sabab kerak"); return; }
                      rejectRequest(r.id, reason);
                      toast.success("Ariza rad etildi");
                    }}>Rad etish</Button>
                  </div>
                </div>
              )}
              {r.status !== "pending" && (
                <div className="text-sm pt-2 border-t">
                  <span className="text-muted-foreground">Izoh: </span>{r.adminComment ?? "—"}
                  {r.approvedPoint != null && <span className="ml-4 text-muted-foreground">Berilgan ball: <span className="text-foreground font-medium">{r.approvedPoint}</span></span>}
                </div>
              )}
            </div>
          ))}
          {requests.length === 0 && <div className="text-center text-muted-foreground py-8">Arizalar yo‘q</div>}
        </CardContent>
      </Card>
    </div>
  );
}
