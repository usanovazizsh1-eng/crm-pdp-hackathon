import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import {
  ActivityRequestDetailDialog,
  ActivityStatusBadge,
} from "@/components/activity-request-ui";
import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useApp } from "@/lib/auth";
import { formatDate } from "@/lib/formatting";
import { activityTypeLabels, type ActivityRequest } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/student/activity-requests")({
  component: StudentActivityRequestsPage,
});

function StudentActivityRequestsPage() {
  const { currentStudent, activityRequests } = useApp();
  const [selectedRequest, setSelectedRequest] = useState<ActivityRequest | null>(null);

  const requests = useMemo(
    () =>
      activityRequests
        .filter((request) => request.studentId === currentStudent?.id)
        .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()),
    [activityRequests, currentStudent?.id],
  );

  return (
    <RequireRole role="student">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Arizalar
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Mening arizalarim
          </h1>
        </div>

        {requests.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {requests.map((request) => (
              <button
                key={request.id}
                type="button"
                onClick={() => setSelectedRequest(request)}
                className="text-left"
              >
                <Card className="h-full rounded-[28px] border-border/70 bg-card/95 transition-transform duration-150 hover:-translate-y-1 hover:shadow-lg">
                  <CardContent className="space-y-5 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Badge variant="secondary" className="rounded-full px-3 py-1">
                        {activityTypeLabels[request.type]}
                      </Badge>
                      <ActivityStatusBadge status={request.status} />
                    </div>

                    <div>
                      <div className="text-lg font-semibold text-foreground">{request.title}</div>
                      <div className="mt-2 text-sm leading-6 text-muted-foreground">
                        {request.description}
                      </div>
                    </div>

                    <div className="grid gap-3 rounded-[22px] border border-border/60 bg-muted/20 p-4 text-sm">
                      <MetaLine label="Sana" value={formatDate(request.createdAt)} />
                      <MetaLine
                        label="Ball"
                        value={request.approvedPoint != null ? String(request.approvedPoint) : "-"}
                      />
                    </div>
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-border/70 bg-card/80 p-10 text-center text-sm text-muted-foreground">
            Hozircha yuborilgan arizalar mavjud emas.
          </div>
        )}

        <ActivityRequestDetailDialog
          request={selectedRequest}
          open={Boolean(selectedRequest)}
          onOpenChange={(open) => {
            if (!open) setSelectedRequest(null);
          }}
        />
      </div>
    </RequireRole>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
