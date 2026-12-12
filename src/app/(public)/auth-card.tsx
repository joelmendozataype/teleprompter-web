import { Card } from "@/components/ui/card";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-sm">
      <Card className="space-y-6 p-6">
        <h1 className="text-xl font-semibold">{title}</h1>
        {children}
      </Card>
    </div>
  );
}
