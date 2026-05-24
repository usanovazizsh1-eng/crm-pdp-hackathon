import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ActivityStatusBadge, FilePreviewCard } from "@/components/activity-request-ui";
import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/auth";
import { formatDateTime } from "@/lib/formatting";
import { activityTypeLabels, type ActivityRequest, type RequestStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/admin/activity-requests")({
  component: AdminActivityRequestsPage,
});

function AdminActivityRequestsPage() {
  const { students, activityRequests, approveActivityRequest, rejectActivityRequest } = useApp();
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [approvedPoint, setApprovedPoint] = useState("");
  const [comment, setComment] = useState("");

  const selectedRequest = activityRequests.find((request) => request.id === selectedRequestId) ?? null;
  const selectedStudent = students.find((student) => student.id === selectedRequest?.studentId);

  const requestsByStatus = useMemo(
    () => ({
      pending: activityRequests.filter((request) => request.status === "pending"),
      approved: activityRequests.filter((request) => request.status === "approved"),
      rejected: activityRequests.filter((request) => request.status === "rejected"),
    }),
    [activityRequests],
  );

  const openDialog = (request: ActivityRequest) => {
    setSelectedRequestId(request.id);
    setApprovedPoint(request.approvedPoint != null ? String(request.approvedPoint) : "");
    setComment(request.adminComment ?? "");
  };

  const closeDialog = () => {
    setSelectedRequestId(null);
    setApprovedPoint("");
    setComment("");
  };

  const onApprove = () => {
    if (!selectedRequest) return;

    const numericScore = Number(approvedPoint);
    if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 10) {
      toast.error("Tasdiqlangan ball 0 dan 10 gacha bo'lishi kerak");
      return;
    }

    const result = approveActivityRequest(selectedRequest.id, numericScore, comment);
    if (!result.ok) {
      toast.error(result.error ?? "Ariza tasdiqlanmadi");
      return;
    }

    toast.success("Ariza tasdiqlandi");
    closeDialog();
  };

  const onReject = () => {
    if (!selectedRequest) return;

    const result = rejectActivityRequest(selectedRequest.id, comment);
    if (!result.ok) {
      toast.error(result.error ?? "Ariza rad etilmadi");
      return;
    }

    toast.success("Ariza rad etildi");
    closeDialog();
  };

  return (
    <RequireRole role="admin">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Faollik arizalari
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Arizalarni ko'rib chiqish
          </h1>
        </div>

        <Tabs defaultValue="pending" className="space-y-5">
          <TabsList className="h-auto rounded-xl p-1">
            <TabsTrigger value="pending">Kutilmoqda</TabsTrigger>
            <TabsTrigger value="approved">Tasdiqlandi</TabsTrigger>
            <TabsTrigger value="rejected">Rad etildi</TabsTrigger>
          </TabsList>

          <StatusTab
            value="pending"
            requests={requestsByStatus.pending}
            onOpen={openDialog}
            studentsMap={students}
          />
          <StatusTab
            value="approved"
            requests={requestsByStatus.approved}
            onOpen={openDialog}
            studentsMap={students}
          />
          <StatusTab
            value="rejected"
            requests={requestsByStatus.rejected}
            onOpen={openDialog}
            studentsMap={students}
          />
        </Tabs>

        <Dialog
          open={Boolean(selectedRequest)}
          onOpenChange={(open) => {
            if (!open) closeDialog();
          }}
        >
          <DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto rounded-[22px] border-border/70 p-0">
            {selectedRequest ? (
              <>
                <DialogHeader className="border-b border-border/70 px-6 py-5">
                  <DialogTitle>{selectedRequest.title}</DialogTitle>
                  <DialogDescription>
                    {selectedStudent?.fullName} · {formatDateTime(selectedRequest.createdAt)}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 px-6 py-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <ActivityStatusBadge status={selectedRequest.status} />
                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                      {activityTypeLabels[selectedRequest.type]}
                    </Badge>
                  </div>

                  <div className="rounded-[16px] border border-border/60 bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
                    {selectedRequest.description}
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <FilePreviewCard file={selectedRequest.certificateFile} title="Sertifikat fayli" />
                    <FilePreviewCard file={selectedRequest.proofFile} title="Isbotlovchi rasm" />
                  </div>

                  {selectedRequest.status === "pending" ? (
                    <div className="grid gap-5 rounded-[20px] border border-border/70 bg-card/95 p-5 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="approved-point">Tasdiqlangan ball</Label>
                        <Input
                          id="approved-point"
                          type="number"
                          min={0}
                          max={10}
                          value={approvedPoint}
                          onChange={(event) => setApprovedPoint(event.target.value)}
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="admin-comment">Izoh / Rad etish sababi</Label>
                        <Textarea
                          id="admin-comment"
                          value={comment}
                          onChange={(event) => setComment(event.target.value)}
                          placeholder="Izoh kiriting"
                        />
                      </div>
                      <div className="flex flex-wrap justify-end gap-3 md:col-span-2">
                        <Button type="button" variant="outline" onClick={onReject}>
                          Rad etish
                        </Button>
                        <Button type="button" onClick={onApprove}>
                          Tasdiqlash
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[16px] border border-border/60 bg-background/80 p-4">
                      <div className="text-sm font-semibold text-foreground">Admin izohi</div>
                      <div className="mt-2 text-sm leading-6 text-muted-foreground">
                        {selectedRequest.adminComment || "-"}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </RequireRole>
  );
}

function StatusTab({
  value,
  requests,
  onOpen,
  studentsMap,
}: {
  value: RequestStatus;
  requests: ActivityRequest[];
  onOpen: (request: ActivityRequest) => void;
  studentsMap: ReturnType<typeof useApp>["students"];
}) {
  return (
    <TabsContent value={value}>
      {requests.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {requests.map((request) => {
            const student = studentsMap.find((item) => item.id === request.studentId);

            return (
              <button
                key={request.id}
                type="button"
                onClick={() => onOpen(request)}
                className="w-full cursor-pointer text-left"
              >
                <Card className="cursor-pointer rounded-[20px] border-border/70 bg-card/95 transition-transform duration-150 hover:-translate-y-1 hover:shadow-lg">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-base font-semibold text-foreground">{request.title}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{student?.fullName}</div>
                      </div>
                      <ActivityStatusBadge status={request.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <Badge variant="secondary">{activityTypeLabels[request.type]}</Badge>
                      <span>{formatDateTime(request.createdAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[20px] border border-dashed border-border/70 bg-card/80 p-10 text-center text-sm text-muted-foreground">
          Ushbu holatda arizalar mavjud emas.
        </div>
      )}
    </TabsContent>
  );
}
