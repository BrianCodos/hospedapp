"use client";
import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  Italic,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
} from "lucide-react";
import {
  plainRichText,
  richTextPlain,
  type RichTextNode,
} from "@/lib/catalog/rich-text";
export function DescriptionEditor({
  text,
  rich,
  disabled,
}: {
  text: string;
  rich?: RichTextNode;
  disabled: boolean;
}) {
  const [value, setValue] = useState<RichTextNode>(
    () => rich || plainRichText(text),
  );
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: false,
        underline: false,
        trailingNode: false,
      }),
      TextAlign.configure({ types: ["paragraph"] }),
    ],
    content: value,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": "Descripción",
        "aria-multiline": "true",
        "aria-required": "true",
        class: "description-editable",
      },
    },
    onUpdate: ({ editor }) => setValue(editor.getJSON() as RichTextNode),
  });
  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            strike: editor.isActive("strike"),
            left: editor.isActive({ textAlign: "left" }),
            center: editor.isActive({ textAlign: "center" }),
            right: editor.isActive({ textAlign: "right" }),
            justify: editor.isActive({ textAlign: "justify" }),
            bullet: editor.isActive("bulletList"),
            ordered: editor.isActive("orderedList"),
          }
        : null,
  });
  const tools = [
    {
      label: "Negrita",
      Icon: Bold,
      pressed: active?.bold,
      run: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      label: "Cursiva",
      Icon: Italic,
      pressed: active?.italic,
      run: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      label: "Tachado",
      Icon: Strikethrough,
      pressed: active?.strike,
      run: () => editor?.chain().focus().toggleStrike().run(),
    },
    ...(
      [
        ["left", "Alinear a la izquierda", AlignLeft],
        ["center", "Centrar", AlignCenter],
        ["right", "Alinear a la derecha", AlignRight],
        ["justify", "Justificar", AlignJustify],
      ] as const
    ).map(([alignment, label, Icon]) => ({
      label,
      Icon,
      pressed: active?.[alignment],
      run: () => editor?.chain().focus().setTextAlign(alignment).run(),
    })),
    {
      label: "Lista de puntos",
      Icon: List,
      pressed: active?.bullet,
      run: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Lista numerada",
      Icon: ListOrdered,
      pressed: active?.ordered,
      run: () => editor?.chain().focus().toggleOrderedList().run(),
    },
  ];
  return (
    <div className="editor-wide property-field">
      <span>Descripción</span>
      <div className="description-editor">
        <div
          className="description-toolbar"
          role="group"
          aria-label="Formato de descripción"
        >
          {tools.map(({ label, Icon, pressed, run }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={!!pressed}
              disabled={disabled || !editor}
              onClick={run}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
        <EditorContent editor={editor} />
      </div>
      <small>{richTextPlain(value).trim().length} / 5000 caracteres</small>
      <input
        type="hidden"
        name="description"
        value={richTextPlain(value).trim()}
      />
      <input
        type="hidden"
        name="descriptionRich"
        value={JSON.stringify(value)}
      />
    </div>
  );
}
