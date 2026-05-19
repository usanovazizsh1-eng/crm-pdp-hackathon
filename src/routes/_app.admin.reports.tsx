import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/RequireRole";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/admin/reports")({
  component: () => (
    <RequireRole role="admin">
      <Reports />
    </RequireRole>
  ),
});

function Reports() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hisobotlar</h1>
      <Card>
        <CardHeader><CardTitle>Eksport</CardTitle></CardHeader>
        <CardContent className="flex gap-3">
          <Button onClick={() => toast.info("Demo: Excel eksport tayyorlanmoqda...")}>Excel eksport</Button>
          <Button variant="outline" onClick={() => toast.info("Demo: PDF eksport tayyorlanmoqda...")}>PDF eksport</Button>
        </CardContent>
      </Card>
    </div>
  );
}
