import type { ErrorCode } from "@/lib/errors";

/** Traduce códigos de error de Supabase Auth a códigos de dominio (RF-UX-03). */
export function mapAuthError(error: { code?: string; status?: number } | null): ErrorCode {
  switch (error?.code) {
    case "invalid_credentials":
      return "INVALID_CREDENTIALS";
    case "email_not_confirmed":
      return "EMAIL_NOT_CONFIRMED";
    case "user_already_exists":
    case "email_exists":
      return "EMAIL_TAKEN";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "RATE_LIMITED";
    case "weak_password":
    case "validation_failed":
      return "VALIDATION";
    case "otp_expired":
    case "flow_state_expired":
      return "LINK_EXPIRED";
    case "session_not_found":
    case "session_expired":
      return "SESSION_EXPIRED";
    default:
      return error?.status === 429 ? "RATE_LIMITED" : "AUTH_UNAVAILABLE";
  }
}
