import { describe, expect, it } from "vitest";
import { countChars, countWords, normalizeText, safeInternalPath } from "@/lib/text";

describe("countChars (coincide con char_length de PostgreSQL)", () => {
  it("cuenta emojis como un carácter", () => {
    expect("😀".length).toBe(2);
    expect(countChars("😀")).toBe(1);
  });
  it("cuenta tildes y eñes", () => expect(countChars("añoé")).toBe(4));
});

describe("normalizeText", () => {
  it("quita BOM y unifica saltos de línea", () => {
    expect(normalizeText("\uFEFFa\r\nb\rc\n")).toBe("a\nb\nc\n");
  });
});

describe("countWords", () => {
  it("vacío = 0", () => expect(countWords("   ")).toBe(0));
  it("separa por espacios y saltos", () => expect(countWords("hola  mundo\nde nuevo")).toBe(4));
});

describe("safeInternalPath (evita redirecciones abiertas)", () => {
  it.each([
    [undefined, "/guiones"],
    ["", "/guiones"],
    ["https://malicioso.com", "/guiones"],
    ["//malicioso.com", "/guiones"],
    ["/\\malicioso.com", "/guiones"],
    ["/categorias", "/categorias"],
    ["/guiones/abc?x=1", "/guiones/abc?x=1"],
  ])("%s → %s", (input, expected) => {
    expect(safeInternalPath(input)).toBe(expected);
  });
});
