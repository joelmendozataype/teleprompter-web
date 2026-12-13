import type { Metadata } from "next";
import { RecordingLoader } from "@/features/recording/components/recording-loader";
import { loadScriptOr404 } from "@/features/scripts/load-script";

export const metadata: Metadata = { title: "Grabar" };

/** P-07 Grabación y P-08 Revisión (RF-GRA-01 a 11). */
export default async function RecordPage({ params }: { params: Promise<{ id: string }> }) {
  const script = await loadScriptOr404((await params).id);
  return (
    <RecordingLoader
      title={script.title}
      content={script.content}
      backHref={`/guiones/${script.id}`}
    />
  );
}
