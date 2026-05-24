import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useApp, readStoredUser, roleHome } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { demoUsers, roleLabels } from "@/lib/app-config";

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const user = readStoredUser();
    if (user) throw redirect({ to: roleHome(user.role) });
  },
  component: LoginPage,
});

function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const fillDemoUser = (demoPhone: string, demoPassword: string) => {
    setPhone(demoPhone);
    setPassword(demoPassword);
    setError("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const u = login(phone.trim(), password);
    if (!u) {
      setError("Telefon yoki parol noto‘g‘ri");
      return;
    }
    navigate({ to: roleHome(u.role) });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.1),_transparent_40%),linear-gradient(180deg,_rgba(248,250,252,1),_rgba(226,232,240,0.75))] p-4 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="hidden rounded-[32px] border-border/70 bg-slate-950 text-white shadow-2xl lg:block">
          <CardHeader className="space-y-4 p-8">
            <Badge className="w-fit rounded-full bg-white/10 px-3 py-1 text-white hover:bg-white/10">
              Demo platforma
            </Badge>
            <CardTitle className="text-4xl leading-tight">PDP Grant Monitoring System</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-8 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Maqsad</div>
                <div className="mt-2 text-lg font-semibold">Navigatsiya asosi</div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Tillar</div>
                <div className="mt-2 text-lg font-semibold">To'liq Uzbek UI</div>
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm font-semibold">Demo foydalanuvchilar</div>
              <div className="mt-4 space-y-3">
                {demoUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => fillDemoUser(user.phone, user.password)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-left transition-colors hover:bg-white/10"
                  >
                    <div>
                      <div className="text-sm font-medium">{roleLabels[user.role]}</div>
                      <div className="text-xs text-slate-400">{user.phone}</div>
                    </div>
                    <div className="text-xs text-slate-400">Parol: 123456</div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[32px] border-border/70 bg-card/95 shadow-xl backdrop-blur">
          <CardHeader className="space-y-3 p-8">
            <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
              Tizimga kirish
            </Badge>
            <CardTitle className="text-3xl">Hisobingizga kiring</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-8 pt-0">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon raqam</Label>
                <Input
                  id="phone"
                  placeholder="+998900000001"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Parol</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="123456"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button
                type="submit"
                className="w-full rounded-xl transition-[transform,box-shadow,filter,background-color] duration-150 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_12px_30px_-12px_hsl(var(--primary)/0.7)] active:translate-y-0 active:scale-[0.98] active:shadow-sm"
              >
                Kirish
              </Button>
            </form>

            <div className="rounded-3xl border border-dashed border-border/80 bg-muted/35 p-4 lg:hidden">
              <div className="text-sm font-semibold text-foreground">
                Demo loginlar (parol: 123456)
              </div>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                {demoUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => fillDemoUser(user.phone, user.password)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/70 px-3 py-3 text-left transition-colors hover:bg-background"
                  >
                    <span>{roleLabels[user.role]}</span>
                    <span className="font-medium text-foreground">{user.phone}</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
