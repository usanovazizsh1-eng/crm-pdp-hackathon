import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";

import { RequireRole } from "@/components/RequireRole";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/auth";
import { activityTypeLabels, type ActivityFile, type ActivityType } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/student/new-request")({
  component: StudentNewRequestPage,
});

const activityTypes = Object.keys(activityTypeLabels) as ActivityType[];

function StudentNewRequestPage() {
  const navigate = useNavigate();
  const { submitActivityRequest } = useApp();
  const [type, setType] = useState<ActivityType | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onFileChange =
    (setter: (file: File | null) => void) => (event: ChangeEvent<HTMLInputElement>) => {
      setter(event.target.files?.[0] ?? null);
    };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!type || !title.trim() || !description.trim() || !certificateFile || !proofFile) {
      setError("Barcha maydonlar va ikkala fayl ham majburiy.");
      return;
    }

    setSubmitting(true);

    try {
      const [preparedCertificate, preparedProof] = await Promise.all([
        fileToActivityFile(certificateFile),
        fileToActivityFile(proofFile),
      ]);

      const result = submitActivityRequest({
        type,
        title,
        description,
        certificateFile: preparedCertificate,
        proofFile: preparedProof,
      });

      if (!result.ok) {
        setError(result.error ?? "Ariza yuborilmadi");
        return;
      }

      toast.success("Ariza muvaffaqiyatli yuborildi");
      navigate({ to: "/student/activity-requests" });
    } catch {
      setError("Fayllarni o'qishda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RequireRole role="student">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Yangi ariza
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Yangi ariza yuborish
          </h1>
        </div>

        <Card className="rounded-[32px] border-border/70 bg-card/95 shadow-sm">
          <CardHeader>
            <CardTitle>Faollik arizasi formasi</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={onSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Faollik turi</Label>
                  <Select value={type} onValueChange={(value) => setType(value as ActivityType)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Faollik turini tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {activityTypes.map((item) => (
                        <SelectItem key={item} value={item}>
                          {activityTypeLabels[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Sarlavha</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Masalan, Hackathon sertifikati"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Tavsif</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Faollik haqida qisqacha yozing"
                  className="min-h-32"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="certificate">Sertifikat fayli</Label>
                  <Input id="certificate" type="file" accept=".jpg,.jpeg,.png,.webp,.svg,.pdf" onChange={onFileChange(setCertificateFile)} />
                  <SelectedFileMeta file={certificateFile} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proof">Isbotlovchi rasm</Label>
                  <Input id="proof" type="file" accept=".jpg,.jpeg,.png,.webp,.svg,.pdf" onChange={onFileChange(setProofFile)} />
                  <SelectedFileMeta file={proofFile} />
                </div>
              </div>

              {error ? <div className="text-sm text-destructive">{error}</div> : null}

              <div className="flex justify-end">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Yuborilmoqda..." : "Arizani yuborish"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </RequireRole>
  );
}

function SelectedFileMeta({ file }: { file: File | null }) {
  return (
    <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
      {file ? `${file.name} · ${Math.ceil(file.size / 1024)} KB` : "Fayl hali tanlanmagan"}
    </div>
  );
}

function fileToActivityFile(file: File): Promise<ActivityFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        url: String(reader.result),
      });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
