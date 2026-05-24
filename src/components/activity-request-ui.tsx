import type { ActivityFile, ActivityRequest } from "@/lib/mock-data";
import { activityTypeLabels, statusLabels } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/formatting";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
} as const;

export function ActivityStatusBadge({
  status,
  className,
}: {
  status: ActivityRequest["status"];
  className?: string;
}) {
  return (
    <Badge className={cn("border shadow-none", STATUS_STYLES[status], className)}>
      {statusLabels[status]}
    </Badge>
  );
}

export function FilePreviewCard({
  file,
  title,
  subtitle,
}: {
  file: ActivityFile;
  title: string;
  subtitle?: string;
}) {
  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf";

  return (
    <Card className="overflow-hidden rounded-[16px] border-border/70 bg-card/95 shadow-sm">
      <CardContent className="space-y-4 p-4">
        <div>
          <div className="text-sm font-semibold text-foreground">{title}</div>
          {subtitle ? <div className="text-sm text-muted-foreground">{subtitle}</div> : null}
        </div>

        <div className="overflow-hidden rounded-xl border border-border/60 bg-muted/20">
          {isImage ? (
            <img src={file.url} alt={file.name} className="h-72 w-full object-cover" />
          ) : isPdf ? (
            <iframe src={file.url} title={file.name} className="h-72 w-full bg-white" />
          ) : (
            <div className="flex h-72 items-center justify-center px-6 text-center text-sm text-muted-foreground">
              Ushbu fayl turi uchun ichki preview mavjud emas.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-sm">
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground">{file.name}</div>
            <div className="text-muted-foreground">{file.type}</div>
          </div>
          <a
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full border border-border/60 px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted"
          >
            Ochish
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export function ActivityRequestDetailDialog({
  request,
  open,
  onOpenChange,
  studentName,
}: {
  request: ActivityRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentName?: string;
}) {
  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto rounded-[22px] border-border/70 p-0">
        <DialogHeader className="border-b border-border/70 px-6 py-5">
          <DialogTitle>{request.title}</DialogTitle>
          <DialogDescription>
            {activityTypeLabels[request.type]} · {formatDateTime(request.createdAt)}
            {studentName ? ` · ${studentName}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 px-6 py-6">
          <div className="flex flex-wrap items-center gap-3">
            <ActivityStatusBadge status={request.status} />
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              {activityTypeLabels[request.type]}
            </Badge>
            {request.approvedPoint != null ? (
              <Badge variant="outline" className="rounded-full px-3 py-1">
                Tasdiqlangan ball: {request.approvedPoint}
              </Badge>
            ) : null}
          </div>

          <div className="rounded-[16px] border border-border/60 bg-muted/20 p-4">
            <div className="text-sm font-semibold text-foreground">Tavsif</div>
            <div className="mt-2 text-sm leading-6 text-muted-foreground">{request.description}</div>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <FilePreviewCard
              file={request.certificateFile}
              title="Sertifikat fayli"
              subtitle="Talaba yuklagan sertifikat yoki rasmiy hujjat"
            />
            <FilePreviewCard
              file={request.proofFile}
              title="Isbotlovchi rasm"
              subtitle="Faollikni tasdiqlovchi foto yoki qo'shimcha dalil"
            />
          </div>

          <div className="rounded-[16px] border border-border/60 bg-background/80 p-4">
            <div className="text-sm font-semibold text-foreground">Admin izohi</div>
            <div className="mt-2 text-sm leading-6 text-muted-foreground">
              {request.adminComment || "Hozircha izoh qoldirilmagan."}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
