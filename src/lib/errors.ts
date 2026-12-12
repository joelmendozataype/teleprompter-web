/**
 * Catálogo de errores de dominio y mensajes en español (diseño detallado §6.6, RF-UX-03).
 * Los mensajes nunca exponen detalles técnicos.
 */
export const ERROR_MESSAGES = {
  VALIDATION: "Revisa los datos marcados.",
  INVALID_CREDENTIALS: "Correo o contraseña incorrectos.",
  EMAIL_NOT_CONFIRMED:
    "Aún no confirmaste tu correo. Revisa tu bandeja de entrada y la carpeta de spam.",
  EMAIL_TAKEN: "Ya existe una cuenta con este correo.",
  RATE_LIMITED: "Demasiados intentos. Espera unos minutos y vuelve a intentarlo.",
  SESSION_EXPIRED:
    "Tu sesión expiró. Inicia sesión de nuevo; tu texto se mantiene en esta pantalla.",
  DB_UNAVAILABLE: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
  AUTH_UNAVAILABLE: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
  NOT_FOUND: "No encontramos este guion.",
  CATEGORY_NOT_FOUND: "La categoría seleccionada ya no existe.",
  DUPLICATE_NAME: "Ya tienes una categoría con ese nombre.",
  LINK_EXPIRED: "El enlace no es válido o ya caducó. Solicita uno nuevo.",
  CAM_DENIED: "No diste permiso para usar la cámara o el micrófono.",
  CAM_NOT_FOUND: "No encontramos una cámara o un micrófono conectados.",
  CAM_IN_USE: "Otra aplicación está usando la cámara. Ciérrala e inténtalo de nuevo.",
  INSECURE_CONTEXT: "La cámara solo funciona en conexiones seguras (https).",
  REC_UNSUPPORTED:
    "Este navegador no permite grabar video. Usa Chrome, Edge, Firefox o Safari actualizados.",
  REC_FAILED: "La grabación se interrumpió. Puedes revisar lo grabado hasta ahora.",
  SERVER_ERROR: "Ocurrió un error inesperado. Inténtalo de nuevo.",
} as const;

export type ErrorCode = keyof typeof ERROR_MESSAGES;

export function messageFor(code: ErrorCode): string {
  return ERROR_MESSAGES[code];
}
