/**
 * Selección del formato de grabación (ADR-05, RF-GRA-09, RNF-COM-02).
 * Se prefiere MP4 y, si el navegador no lo admite, WebM.
 */

export type MimeChoice = { mimeType: string; extension: "mp4" | "webm"; label: "MP4" | "WebM" };

export const MIME_CANDIDATES: readonly string[] = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function selectMimeType(isTypeSupported: (type: string) => boolean): MimeChoice | null {
  for (const mimeType of MIME_CANDIDATES) {
    let ok = false;
    try {
      ok = isTypeSupported(mimeType);
    } catch {
      ok = false;
    }
    if (!ok) continue;
    const mp4 = mimeType.startsWith("video/mp4");
    return { mimeType, extension: mp4 ? "mp4" : "webm", label: mp4 ? "MP4" : "WebM" };
  }
  return null;
}

/** Formato para el navegador actual, o null si no hay MediaRecorder o ningún tipo es compatible. */
export function selectMimeTypeForBrowser(): MimeChoice | null {
  if (typeof window === "undefined" || typeof window.MediaRecorder === "undefined") return null;
  return selectMimeType((t) => window.MediaRecorder.isTypeSupported(t));
}
