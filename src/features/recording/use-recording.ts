"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildFileName } from "./file-name";
import { MediaAccessError, requestStream, stopStream, type MediaErrorCode } from "./media-access";
import { selectMimeTypeForBrowser, type MimeChoice } from "./mime";
import { canPauseRecording, RecorderService } from "./recorder";

/** Estados de la grabación (diseño §5.2). */
export type RecordingPhase =
  | "idle"
  | "requesting"
  | "previewing"
  | "recording"
  | "paused"
  | "review"
  | "permissionError"
  | "recordingError";

export type RecordingOutput = {
  url: string;
  fileName: string;
  durationMs: number;
  sizeBytes: number;
  format: MimeChoice["label"];
};

/** Callbacks para sincronizar el teleprompter con la grabación (RF-GRA-06). */
export type RecordingSync = {
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
};

/**
 * Máquina de estados de la grabación (RF-GRA-01 a 11, RN-11, RN-12, RNF-PRO-01/02).
 * Montar solo en el cliente: consulta MediaRecorder al iniciar.
 */
export function useRecording(title: string, sync: RecordingSync) {
  const [mime] = useState<MimeChoice | null>(() => selectMimeTypeForBrowser());
  const [canPause] = useState(() => canPauseRecording());
  const [phase, setPhase] = useState<RecordingPhase>("idle");
  const [errorCode, setErrorCode] = useState<MediaErrorCode | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [output, setOutput] = useState<RecordingOutput | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  /** RNF-FIA-02: la grabación terminó por un fallo y no por «Detener». */
  const [interrupted, setInterrupted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const recorderRef = useRef<RecorderService | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);
  const syncRef = useRef(sync);
  useEffect(() => {
    syncRef.current = sync;
  });

  // RF-GRA-10: al salir de la pantalla o cerrar la pestaña se liberan cámara y micrófono,
  // y se libera la memoria del video.
  useEffect(() => {
    const release = () => stopStream(streamRef.current);
    window.addEventListener("pagehide", release);
    return () => {
      window.removeEventListener("pagehide", release);
      release();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  // Duración en vivo mientras se graba (RNF-PRO-01).
  const live = phase === "recording" || phase === "paused";
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setElapsedMs(recorderRef.current?.elapsedMs() ?? 0), 250);
    return () => clearInterval(id);
  }, [live]);

  /** RF-GRA-01: solo tras pulsar «Activar cámara» (RN-12). */
  const activateCamera = useCallback(async () => {
    if (!mime) {
      setErrorCode("UNSUPPORTED");
      setPhase("permissionError");
      return;
    }
    setPhase("requesting");
    setErrorCode(null);
    try {
      const s = await requestStream();
      streamRef.current = s;
      setStream(s);
      setPhase("previewing");
    } catch (e) {
      setErrorCode(e instanceof MediaAccessError ? e.code : "UNKNOWN");
      setPhase("permissionError");
    }
  }, [mime]);

  const releaseCamera = useCallback(() => {
    stopStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
  }, []);

  /** RF-GRA-10: «Desactivar cámara». */
  const deactivateCamera = useCallback(() => {
    releaseCamera();
    setPhase("idle");
  }, [releaseCamera]);

  const finish = useCallback(
    async (rec: RecorderService, failed = false) => {
      const result = await rec.stop();
      recorderRef.current = null;
      syncRef.current.onStop();
      if (result.blob.size === 0) {
        setPhase("recordingError");
        return;
      }
      const url = URL.createObjectURL(result.blob); // local: nunca se sube (RN-11)
      urlRef.current = url;
      setOutput({
        url,
        fileName: buildFileName(title, new Date(), mime?.extension ?? "webm"),
        durationMs: result.durationMs,
        sizeBytes: result.blob.size,
        format: mime?.label ?? "WebM",
      });
      setDownloaded(false);
      setInterrupted(failed);
      setPhase("review");
    },
    [mime, title],
  );

  /** RF-GRA-03. RNF-PRO-02: única ruta que inicia MediaRecorder, y solo desde el botón «Grabar». */
  const startRecording = useCallback(() => {
    const s = streamRef.current;
    if (!s || !mime || recorderRef.current) return;
    const rec = new RecorderService(s, mime.mimeType);
    // RNF-FIA-02: ante un fallo se detiene la grabación (por si el navegador no lo hizo) y se avisa.
    // Si llegó algún fragmento, se puede revisar y descargar lo grabado hasta ese momento.
    rec.onError(() => {
      if (rec.hasData) void finish(rec, true);
      else {
        void rec.stop();
        recorderRef.current = null;
        syncRef.current.onStop();
        setPhase("recordingError");
      }
    });
    recorderRef.current = rec;
    rec.start();
    setElapsedMs(0);
    setPhase("recording");
    syncRef.current.onStart(); // RF-GRA-06 (1)
  }, [finish, mime]);

  /** RF-GRA-04 y RF-GRA-06 (2). */
  const pauseRecording = useCallback(() => {
    if (!canPause || !recorderRef.current) return;
    recorderRef.current.pause();
    setPhase("paused");
    syncRef.current.onPause();
  }, [canPause]);

  const resumeRecording = useCallback(() => {
    if (!recorderRef.current) return;
    recorderRef.current.resume();
    setPhase("recording");
    syncRef.current.onResume();
  }, []);

  /** RF-GRA-03 (2) y RF-GRA-06 (3). */
  const stopRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (rec) void finish(rec);
  }, [finish]);

  const clearOutput = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setOutput(null);
    setDownloaded(false);
    setInterrupted(false);
  }, []);

  /** «Grabar de nuevo»: vuelve a la vista previa con la cámara activa. */
  const recordAgain = useCallback(() => {
    clearOutput();
    setPhase(streamRef.current ? "previewing" : "idle");
  }, [clearOutput]);

  /** «Descartar»: borra el video y libera la cámara. */
  const discard = useCallback(() => {
    clearOutput();
    releaseCamera();
    setPhase("idle");
  }, [clearOutput, releaseCamera]);

  /** Tras un error de grabación se vuelve a la vista previa. */
  const acknowledgeError = useCallback(() => {
    setPhase(streamRef.current ? "previewing" : "idle");
  }, []);

  return {
    phase,
    mime,
    canPause,
    errorCode,
    stream,
    output,
    downloaded,
    interrupted,
    elapsedMs,
    cameraActive: stream !== null,
    /** Hay un video que se perdería al salir (RF-GRA-11). */
    hasUnsavedVideo:
      phase === "recording" || phase === "paused" || (phase === "review" && !downloaded),
    activateCamera,
    deactivateCamera,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    markDownloaded: () => setDownloaded(true),
    recordAgain,
    discard,
    acknowledgeError,
  };
}
