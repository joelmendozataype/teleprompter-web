import { describe, expect, it } from "vitest";
import { CATEGORY_NAME_MAX, createCategorySchema } from "@/features/categories/schemas";

describe("createCategorySchema (RN-05)", () => {
  it("recorta y acepta un nombre válido", () => {
    const r = createCategorySchema.safeParse({ name: "  Universidad " });
    expect(r.success && r.data.name).toBe("Universidad");
  });
  it("rechaza vacío", () =>
    expect(createCategorySchema.safeParse({ name: "  " }).success).toBe(false));
  it(`límite de ${CATEGORY_NAME_MAX} caracteres`, () => {
    expect(createCategorySchema.safeParse({ name: "a".repeat(CATEGORY_NAME_MAX) }).success).toBe(
      true,
    );
    expect(
      createCategorySchema.safeParse({ name: "a".repeat(CATEGORY_NAME_MAX + 1) }).success,
    ).toBe(false);
  });
});
