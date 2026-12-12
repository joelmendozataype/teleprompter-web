import { describe, expect, it } from "vitest";
import { CONTENT_MAX, TITLE_MAX, scriptInputSchema } from "@/features/scripts/schemas";

const valid = { title: "Mi guion", content: "Hola", categoryId: null };

describe("scriptInputSchema (RN-02, RN-03)", () => {
  it("acepta datos válidos y recorta el título", () => {
    const r = scriptInputSchema.safeParse({ ...valid, title: "  Mi guion  " });
    expect(r.success && r.data.title).toBe("Mi guion");
  });
  it("rechaza título vacío o solo espacios", () => {
    expect(scriptInputSchema.safeParse({ ...valid, title: "   " }).success).toBe(false);
  });
  it(`acepta título de ${TITLE_MAX} caracteres y rechaza ${TITLE_MAX + 1}`, () => {
    expect(scriptInputSchema.safeParse({ ...valid, title: "a".repeat(TITLE_MAX) }).success).toBe(
      true,
    );
    expect(
      scriptInputSchema.safeParse({ ...valid, title: "a".repeat(TITLE_MAX + 1) }).success,
    ).toBe(false);
  });
  it("cuenta emojis como un carácter en el límite del título", () => {
    expect(scriptInputSchema.safeParse({ ...valid, title: "😀".repeat(TITLE_MAX) }).success).toBe(
      true,
    );
  });
  it("rechaza contenido vacío o solo espacios", () => {
    expect(scriptInputSchema.safeParse({ ...valid, content: " \n\t " }).success).toBe(false);
  });
  it(`acepta contenido de ${CONTENT_MAX} caracteres y rechaza ${CONTENT_MAX + 1}`, () => {
    expect(
      scriptInputSchema.safeParse({ ...valid, content: "a".repeat(CONTENT_MAX) }).success,
    ).toBe(true);
    expect(
      scriptInputSchema.safeParse({ ...valid, content: "a".repeat(CONTENT_MAX + 1) }).success,
    ).toBe(false);
  });
  it("conserva el contenido tal cual (no lo recorta)", () => {
    const r = scriptInputSchema.safeParse({ ...valid, content: "  texto  \n" });
    expect(r.success && r.data.content).toBe("  texto  \n");
  });
  it("rechaza categoryId que no es UUID", () => {
    expect(scriptInputSchema.safeParse({ ...valid, categoryId: "abc" }).success).toBe(false);
  });
  it("acepta contenido con HTML como texto (se mostrará escapado, RNF-SEG-04)", () => {
    expect(
      scriptInputSchema.safeParse({ ...valid, content: "<script>alert(1)</script>" }).success,
    ).toBe(true);
  });
});
