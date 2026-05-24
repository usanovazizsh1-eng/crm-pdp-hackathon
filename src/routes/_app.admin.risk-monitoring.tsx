import { createFileRoute } from "@tanstack/react-router";

import { RequireRole } from "@/components/RequireRole";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/lib/auth";
import { formatDate, formatTime } from "@/lib/formatting";
import { categoryLabels } from "@/lib/scoring";

export const Route = createFileRoute("/_app/admin/risk-monitoring")({
  component: AdminLogTrackPage,
});

function AdminLogTrackPage() {
  const { loginLogs, scoreLogs } = useApp();

  return (
    <RequireRole role="admin">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Log track</div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Tizim loglari
          </h1>
        </div>

        <Tabs defaultValue="logins" className="space-y-5">
          <TabsList className="h-auto rounded-xl p-1">
            <TabsTrigger value="logins">Tizimga kirish tarixi</TabsTrigger>
            <TabsTrigger value="scores">Ballar o'zgarishi tarixi</TabsTrigger>
          </TabsList>

          <TabsContent value="logins">
            <div className="overflow-hidden rounded-[18px] border border-border/70 bg-card/95 shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sana</TableHead>
                    <TableHead>Vaqt</TableHead>
                    <TableHead>Foydalanuvchi F.I.O</TableHead>
                    <TableHead>Rol</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loginLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{formatDate(log.timestamp)}</TableCell>
                      <TableCell>{formatTime(log.timestamp)}</TableCell>
                      <TableCell className="font-medium">{log.fullName}</TableCell>
                      <TableCell>{log.role}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="scores">
            <div className="overflow-hidden rounded-[18px] border border-border/70 bg-card/95 shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sana</TableHead>
                    <TableHead>Vaqt</TableHead>
                    <TableHead>Kim o'zgartirdi</TableHead>
                    <TableHead>Talaba F.I.O</TableHead>
                    <TableHead>Kategoriya</TableHead>
                    <TableHead>Eski ball -&gt; Yangi ball</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scoreLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{formatDate(log.timestamp)}</TableCell>
                      <TableCell>{formatTime(log.timestamp)}</TableCell>
                      <TableCell className="font-medium">
                        {log.changedByName} ({log.changedByRole})
                      </TableCell>
                      <TableCell>{log.studentName}</TableCell>
                      <TableCell>{categoryLabels[log.category]}</TableCell>
                      <TableCell>
                        {log.oldValue} -&gt; {log.newValue}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </RequireRole>
  );
}
