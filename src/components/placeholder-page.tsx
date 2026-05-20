import type { DemoPageConfig } from "@/lib/demo-pages";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const fallbackColumns = ["Ustun 1", "Ustun 2", "Ustun 3", "Ustun 4"];
const fallbackCards = ["Ko'rsatkich", "Jarayon", "Holat", "Reja"];

export function PlaceholderPage({
  title,
  variant = "table",
  columns = fallbackColumns,
  cardLabels = fallbackCards,
}: DemoPageConfig) {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-border/70 bg-gradient-to-br from-card via-card to-muted/40 shadow-sm">
        <div className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:p-8">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              Demo bo'lim
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
          </div>
          <div className="grid w-full max-w-sm grid-cols-2 gap-3">
            <StatusCard label="Holat" value="Demo" />
            <StatusCard label="Ma'lumot" value="Kutilyapti" />
          </div>
        </div>
      </section>

      {variant === "dashboard" ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {cardLabels.map((label) => (
              <MetricCard key={label} label={label} />
            ))}
          </div>
          <PlaceholderTable
            title="Asosiy monitoring jadvali"
            description="Ma'lumotlar demo versiyada keyin qo'shiladi"
            columns={columns}
          />
        </>
      ) : null}

      {variant === "table" ? (
        <PlaceholderTable
          title={`${title} jadvali`}
          description="Hozircha ma'lumot yo'q"
          columns={columns}
        />
      ) : null}

      {variant === "cards" ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
          {cardLabels.map((label) => (
            <ContentCard key={label} label={label} />
          ))}
        </div>
      ) : null}

      {variant === "profile" ? (
        <div className="grid gap-4 xl:grid-cols-[1.1fr_1.4fr]">
          <Card className="rounded-[24px] border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle>Asosiy profil bloki</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-24 w-24 rounded-3xl" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            {cardLabels.map((label) => (
              <ContentCard key={label} label={label} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-2 text-lg font-semibold text-foreground">{value}</div>
    </div>
  );
}

function MetricCard({ label }: { label: string }) {
  return (
    <Card className="rounded-[24px] border-border/70 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </CardContent>
    </Card>
  );
}

function ContentCard({ label }: { label: string }) {
  return (
    <Card className="rounded-[24px] border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </CardContent>
    </Card>
  );
}

function PlaceholderTable({
  title,
  columns,
}: {
  title: string;
  columns: string[];
}) {
  return (
    <Card className="rounded-[24px] border-border/70 shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((column) => (
                  <TableCell key={`${column}-${rowIndex}`}>
                    <Skeleton className="h-4 w-full max-w-[180px]" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
