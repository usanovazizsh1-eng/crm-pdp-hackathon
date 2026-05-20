import { createFileRoute } from "@tanstack/react-router";

import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/auth";
import { roleLabels } from "@/lib/app-config";

export const Route = createFileRoute("/_app/teacher/profile")({
  component: TeacherProfilePage,
});

function TeacherProfilePage() {
  return (
    <RequireRole role="teacher">
      <TeacherProfileContent />
    </RequireRole>
  );
}

function TeacherProfileContent() {
  const { currentUser } = useApp();
  const groups = currentUser?.assignedGroups ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border/70 bg-card p-6 shadow-sm">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Profil ma'lumotlari
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Profil</h1>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[24px] border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Asosiy ma'lumotlar</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <ReadonlyField label="F.I.Sh" value={currentUser?.fullName ?? "—"} />
            <ReadonlyField label="Telefon raqam" value={currentUser?.phone ?? "—"} />
            <ReadonlyField label="Rol" value={currentUser ? roleLabels[currentUser.role] : "—"} />
            <ReadonlyField label="Foydalanuvchi ID" value={currentUser?.id ?? "—"} />
          </CardContent>
        </Card>

        <Card className="rounded-[24px] border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Biriktirilgan guruhlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {groups.map((group) => (
                <Badge key={group} variant="outline" className="rounded-full px-3 py-1">
                  {group}
                </Badge>
              ))}
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground">
              Ushbu MVP versiyada profil tahrirlash funksiyasi mavjud emas.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} disabled />
    </div>
  );
}
