import { it, expect } from "vitest";
import { richTextSchema, plainRichText } from "@/lib/catalog/rich-text";
import { propertyStatus } from "@/lib/catalog/status";
it("acepta el formato permitido y rechaza contenido ejecutable o marcas adicionales", () => {
  const doc = plainRichText("Una descripción de prueba.");
  expect(richTextSchema.safeParse(doc).success).toBe(true);
  expect(
    richTextSchema.safeParse({
      ...doc,
      content: [{ type: "script", text: "alert(1)" }],
    }).success,
  ).toBe(false);
  expect(
    richTextSchema.safeParse({
      ...doc,
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Una descripción de prueba.",
              marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
            },
          ],
        },
      ],
    }).success,
  ).toBe(false);
  expect(
    richTextSchema.safeParse(plainRichText("x".repeat(5001))).success,
  ).toBe(false);
});
it("migra la publicación antigua y respeta estados explícitos", () => {
  expect(propertyStatus({})).toBe("published");
  expect(propertyStatus({ published: false })).toBe("review");
  expect(propertyStatus({ published: true, status: "renovating" })).toBe(
    "renovating",
  );
});
