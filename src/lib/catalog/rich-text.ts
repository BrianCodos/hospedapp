import { z } from "zod";
export type RichTextNode = {
  type:
    | "doc"
    | "paragraph"
    | "text"
    | "hardBreak"
    | "bulletList"
    | "orderedList"
    | "listItem";
  text?: string;
  marks?: { type: "bold" | "italic" | "strike" }[];
  attrs?: {
    textAlign?: "left" | "center" | "right" | "justify" | null;
    start?: number;
  };
  content?: RichTextNode[];
};
function nodeSchema(depth: number): z.ZodType<RichTextNode> {
  return z.object({
    type: z.enum([
      "doc",
      "paragraph",
      "text",
      "hardBreak",
      "bulletList",
      "orderedList",
      "listItem",
    ]),
    text: z.string().max(5000).optional(),
    marks: z
      .array(z.object({ type: z.enum(["bold", "italic", "strike"]) }))
      .max(3)
      .optional(),
    attrs: z
      .object({
        textAlign: z
          .enum(["left", "center", "right", "justify"])
          .nullable()
          .optional(),
        start: z.number().int().min(1).max(9999).optional(),
      })
      .optional(),
    content:
      depth < 10
        ? z
            .array(z.lazy(() => nodeSchema(depth + 1)))
            .max(500)
            .optional()
        : z.never().optional(),
  });
}
export function richTextPlain(node: RichTextNode): string {
  if (node.type === "text") return node.text || "";
  if (node.type === "hardBreak") return "\n";
  const content = (node.content || []).map(richTextPlain).join("");
  return content + (node.type === "paragraph" ? "\n" : "");
}
export const richTextSchema = nodeSchema(0).refine(
  (node) =>
    node.type === "doc" &&
    richTextPlain(node).trim().length >= 10 &&
    richTextPlain(node).trim().length <= 5000,
  "La descripción debe tener entre 10 y 5000 caracteres.",
);
export function plainRichText(text: string): RichTextNode {
  return {
    type: "doc",
    content: text
      .split("\n")
      .map((line) => ({
        type: "paragraph",
        content: line ? [{ type: "text", text: line }] : [],
      })),
  };
}
