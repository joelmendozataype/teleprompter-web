import type { Metadata } from "next";
import { TeleprompterLoader } from "@/features/teleprompter/components/teleprompter-loader";
import { loadScriptOr404 } from "@/features/scripts/load-script";

export const metadata: Metadata = { title: "Teleprompter" };

/** P-06 Teleprompter (RF-TEL-01 a 12, RF-CTL-01 a 05). */
export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const script = await loadScriptOr404((await params).id);
  return (
    <TeleprompterLoader
      title={script.title}
      content={script.content}
      backHref={`/guiones/${script.id}`}
    />
  );
}
