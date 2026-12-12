import { describe, expect, it } from "vitest";
import { mapDbError } from "@/lib/db-errors";
import { mapAuthError } from "@/features/auth/auth-errors";

describe("mapDbError", () => {
  it.each([
    ["23505", "DUPLICATE_NAME"],
    ["23503", "CATEGORY_NOT_FOUND"],
    ["PGRST116", "NOT_FOUND"],
    ["23514", "VALIDATION"],
    ["XXXXX", "DB_UNAVAILABLE"],
  ])("%s → %s", (code, expected) => expect(mapDbError({ code })).toBe(expected));
});

describe("mapAuthError", () => {
  it.each([
    [{ code: "invalid_credentials" }, "INVALID_CREDENTIALS"],
    [{ code: "email_not_confirmed" }, "EMAIL_NOT_CONFIRMED"],
    [{ code: "over_email_send_rate_limit" }, "RATE_LIMITED"],
    [{ status: 429 }, "RATE_LIMITED"],
    [{ code: "otp_expired" }, "LINK_EXPIRED"],
    [{}, "AUTH_UNAVAILABLE"],
  ])("%o → %s", (err, expected) => expect(mapAuthError(err)).toBe(expected));
});
