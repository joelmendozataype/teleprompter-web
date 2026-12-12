import { describe, expect, it } from "vitest";
import { TXT_MAX_BYTES, importTxtFile } from "@/features/scripts/txt-importer";

function fakeFile(name: string, bytes: Uint8Array, size = bytes.byteLength) {
  return { name, size, type: "text/plain", arrayBuffer: async () => bytes.slice().buffer };
}
const utf8 = (s: string) => new TextEncoder().encode(s);

describe("importTxtFile (RF-GUI-10, RN-08)", () => {
  it("importa un .txt UTF-8 y usa el nombre como título", async () => {
    const r = await importTxtFile(fakeFile("Mi exposición.txt", utf8("\uFEFFLínea 1\r\nLínea 2")));
    expect(r).toEqual({ ok: true, title: "Mi exposición", content: "Línea 1\nLínea 2" });
  });
  it("rechaza otras extensiones", async () => {
    const r = await importTxtFile(fakeFile("guion.docx", utf8("x")));
    expect(r.ok).toBe(false);
  });
  it("rechaza archivos de más de 1 MB sin leerlos", async () => {
    const r = await importTxtFile(fakeFile("grande.txt", utf8("x"), TXT_MAX_BYTES + 1));
    expect(r).toEqual({ ok: false, message: "El archivo supera el máximo de 1 MB." });
  });
  it("rechaza archivos que no son UTF-8 válido", async () => {
    const latin1 = new Uint8Array([0x61, 0xf1, 0x6f]); // «año» en Latin-1
    const r = await importTxtFile(fakeFile("latin1.txt", latin1));
    expect(r.ok).toBe(false);
  });
  it("rechaza archivos vacíos", async () => {
    const r = await importTxtFile(fakeFile("vacio.txt", utf8("   ")));
    expect(r.ok).toBe(false);
  });
});
