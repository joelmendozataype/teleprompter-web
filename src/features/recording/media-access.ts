/**
 * Acceso a la cámara y al micrófono (RF-GRA-01, RF-GRA-02, RF-GRA-10, RF-UX-04).
 * Solo se llama tras pulsar «Activar cámara» (RN-12).
 */

export type MediaErrorCode =
  | "NOT_ALLOWED" // el usuario o el navegador denegó el permiso
  | "NOT_FOUND" // no hay cámara o micrófono
  | "NOT_READABLE" // el dispositivo está en uso por otra aplicación
  | "INSECURE" // página sin HTTPS
  | "UNSUPPORTED" // el navegador no tiene getUserMedia o MediaRecorder
  | "UNKNOWN";

export const VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  width: { ideal: 1280 },
  height: { ideal: 720 },
  frameRate: { ideal: 30 },
  facingMode: "user",
};

export const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: true,
  noiseSuppression: true,
};

export class MediaAccessError extends Error {
  constructor(readonly code: MediaErrorCode) {
    super(code);
  }
}

export function mapMediaError(e: unknown): MediaErrorCode {
  const name = (e as { name?: string } | null)?.name;
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "NOT_ALLOWED";
    case "NotFoundError":
    case "DevicesNotFoundError":
    case "OverconstrainedError":
      return "NOT_FOUND";
    case "NotReadableError":
    case "TrackStartError":
    case "AbortError":
      return "NOT_READABLE";
    case "SecurityError":
      return "INSECURE";
    case "TypeError":
      return "UNSUPPORTED";
    default:
      return "UNKNOWN";
  }
}

type GetUserMedia = (c: MediaStreamConstraints) => Promise<MediaStream>;

/**
 * Pide la cámara y el micrófono. Si la resolución ideal no es posible
 * (OverconstrainedError), reintenta con cualquier cámara.
 */
export async function requestStream(
  getUserMedia: GetUserMedia | undefined = defaultGetUserMedia(),
  secure: boolean = typeof window === "undefined" ? true : window.isSecureContext,
): Promise<MediaStream> {
  if (!secure) throw new MediaAccessError("INSECURE");
  if (!getUserMedia) throw new MediaAccessError("UNSUPPORTED");
  try {
    return await getUserMedia({ video: VIDEO_CONSTRAINTS, audio: AUDIO_CONSTRAINTS });
  } catch (e) {
    if ((e as { name?: string }).name === "OverconstrainedError") {
      try {
        return await getUserMedia({ video: true, audio: AUDIO_CONSTRAINTS });
      } catch (e2) {
        throw new MediaAccessError(mapMediaError(e2));
      }
    }
    throw new MediaAccessError(mapMediaError(e));
  }
}

function defaultGetUserMedia(): GetUserMedia | undefined {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return undefined;
  return (c) => navigator.mediaDevices.getUserMedia(c);
}

/** RF-GRA-10: detiene TODAS las pistas para que se apague el indicador de cámara. */
export function stopStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((t) => t.stop());
}
