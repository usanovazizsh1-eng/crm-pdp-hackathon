import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useApp, roleHome } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const u = login(phone.trim(), password);
    if (!u) { setError("Telefon yoki parol noto‘g‘ri"); return; }
    navigate({ to: roleHome(u.role) });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>PDP Grant Monitoring</CardTitle>
          <CardDescription>Telefon raqami va parol bilan kiring</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefon raqami</Label>
              <Input id="phone" placeholder="+998900000001" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Parol</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">Kirish</Button>
          </form>
          <div className="mt-6 text-xs text-muted-foreground space-y-1">
            <div className="font-medium text-foreground">Demo loginlar (parol: 123456):</div>
            <div>Admin: +998900000001</div>
            <div>O‘qituvchi: +998900000002</div>
            <div>Tyutor: +998900000003</div>
            <div>Talaba: +998900000004</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
