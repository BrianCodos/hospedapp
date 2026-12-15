import { Fragment, type ReactNode } from "react";
import { richTextSchema, type RichTextNode } from "@/lib/catalog/rich-text";
function renderNode(node: RichTextNode): ReactNode {
  const children = node.content?.map((child, i) => (
    <Fragment key={i}>{renderNode(child)}</Fragment>
  ));
  switch (node.type) {
    case "text":
      return (node.marks || []).reduce<ReactNode>(
        (text, mark) =>
          mark.type === "bold" ? (
            <strong>{text}</strong>
          ) : mark.type === "italic" ? (
            <em>{text}</em>
          ) : (
            <s>{text}</s>
          ),
        node.text || "",
      );
    case "hardBreak":
      return <br />;
    case "paragraph":
      return (
        <p style={{ textAlign: node.attrs?.textAlign || undefined }}>
          {children || <br />}
        </p>
      );
    case "bulletList":
      return <ul>{children}</ul>;
    case "orderedList":
      return <ol start={node.attrs?.start}>{children}</ol>;
    case "listItem":
      return <li>{children}</li>;
    default:
      return children;
  }
}
export function RichDescription({
  content,
  fallback,
}: {
  content?: RichTextNode;
  fallback: string;
}) {
  const parsed = richTextSchema.safeParse(content);
  return parsed.success ? (
    <div className="rich-description">{renderNode(parsed.data)}</div>
  ) : (
    <p>{fallback}</p>
  );
}
