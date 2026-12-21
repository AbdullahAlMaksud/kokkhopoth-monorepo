"use client";
import {
  EditorContent,
  useEditor,
  type Editor,
  type JSONContent,
} from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import { articleBody, fromText, webLink } from "@/lib/rich-text";
import { Toolbar } from "./toolbar";
import styles from "./editor.module.css";
import prose from "@/components/prose.module.css";

export function useArticleEditor(
  body: string,
  richText: JSONContent | undefined,
  pending: boolean,
) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: false, isAllowedUri: webLink },
      }),
    ],
    content: articleBody(richText)?.richText ?? fromText(body),
    editorProps: {
      attributes: {
        class: prose.prose + " " + styles.surface,
        role: "textbox",
        "aria-label": "বাংলা লেখা",
        "aria-multiline": "true",
        lang: "bn",
      },
    },
  });
  useEffect(() => {
    editor?.setEditable(!pending, false);
  }, [editor, pending]);
  return editor;
}
export function RichEditor({ editor }: { editor: Editor | null }) {
  return (
    <section className={"full " + styles.wrap}>
      <div className={styles.label}>
        <strong>বাংলা লেখা</strong>
        <small>শব্দ সিলেক্ট করে ফরম্যাট করুন</small>
      </div>
      <div className={styles.frame}>
        {editor && (
          <>
            <Toolbar editor={editor} />
            <BubbleMenu
              editor={editor}
              options={{ placement: "top", offset: 10 }}
            >
              <Toolbar editor={editor} compact />
            </BubbleMenu>
          </>
        )}
        <EditorContent editor={editor} />
      </div>
    </section>
  );
}
