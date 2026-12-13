import { describe, expect, it } from "vitest";
import { callAction } from "@/lib/call-action";
import { messageFor } from "@/lib/errors";

describe("callAction (RNF-FIA-01)", () => {
  it("devuelve el resultado de la acción tal cual", async () => {
    await expect(callAction(async () => ({ ok: true as const, data: 1 }))).resolves.toEqual({
      ok: true,
      data: 1,
    });
  });

  it("convierte un fallo de red en el error de conexión, sin lanzar", async () => {
    const r = await callAction(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(r).toEqual({
      ok: false,
      error: "DB_UNAVAILABLE",
      message: messageFor("DB_UNAVAILABLE"),
    });
    expect(r.ok || r.message.length > 0).toBe(true);
  });
});
