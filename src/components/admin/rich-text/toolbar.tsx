"use client";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  Link2,
  Undo2,
  Redo2,
  RemoveFormatting,
} from "lucide-react";
import { Tooltip } from "radix-ui";
import { useEditorState, type Editor } from "@tiptap/react";
import { webLink } from "@/lib/rich-text";
import styles from "./editor.module.css";
export function Toolbar({
  editor,
  compact = false,
}: {
  editor: Editor;
  compact?: boolean;
}) {
  useEditorState({
    editor,
    selector: ({ transactionNumber }) => transactionNumber,
  });
  const chain = () => editor.chain().focus();
  function link() {
    const href = window
      .prompt(
        "লিংক দিন। মুছতে ঘর খালি রাখুন।",
        editor.getAttributes("link").href ?? "https://",
      )
      ?.trim();
    if (href === undefined) return;
    if (!href) return chain().extendMarkRange("link").unsetLink().run();
    if (!webLink(href)) {
      window.alert("সঠিক ওয়েব লিংক দিন।");
      return;
    }
    chain().extendMarkRange("link").setLink({ href }).run();
  }
  const tools = [
    ["গাঢ়", Bold, "bold", () => chain().toggleBold().run()],
    ["বাঁকা", Italic, "italic", () => chain().toggleItalic().run()],
    [
      "আন্ডারলাইন",
      Underline,
      "underline",
      () => chain().toggleUnderline().run(),
    ],
    ["কেটে দিন", Strikethrough, "strike", () => chain().toggleStrike().run()],
    ["লিংক", Link2, "link", link],
    [
      "উপশিরোনাম",
      Heading2,
      "h2",
      () => chain().toggleHeading({ level: 2 }).run(),
    ],
    [
      "ছোট শিরোনাম",
      Heading3,
      "h3",
      () => chain().toggleHeading({ level: 3 }).run(),
    ],
    ["বুলেট তালিকা", List, "bulletList", () => chain().toggleBulletList().run()],
    [
      "নম্বর তালিকা",
      ListOrdered,
      "orderedList",
      () => chain().toggleOrderedList().run(),
    ],
    ["উদ্ধৃতি", Quote, "blockquote", () => chain().toggleBlockquote().run()],
    [
      "ফরম্যাট মুছুন",
      RemoveFormatting,
      "",
      () => chain().unsetAllMarks().clearNodes().run(),
    ],
    ["আগের অবস্থায় ফিরুন", Undo2, "", () => chain().undo().run()],
    ["আবার প্রয়োগ করুন", Redo2, "", () => chain().redo().run()],
  ] as const;
  return (
    <Tooltip.Provider delayDuration={250}>
      <div
        role="group"
        aria-label={compact ? "নির্বাচিত লেখার ফরম্যাট" : "লেখার ফরম্যাট"}
        className={compact ? styles.bubble : styles.bar}
      >
        {tools
          .slice(0, compact ? 5 : undefined)
          .map(([name, Icon, kind, action]) => (
            <Tooltip.Root key={name}>
              <Tooltip.Trigger asChild>
                <button
                  type="button"
                  aria-label={name}
                  disabled={
                    kind === "link" &&
                    editor.state.selection.empty &&
                    !editor.isActive("link")
                  }
                  aria-pressed={
                    !kind
                      ? undefined
                      : kind === "h2" || kind === "h3"
                        ? editor.isActive("heading", { level: Number(kind[1]) })
                        : editor.isActive(kind)
                  }
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => action()}
                >
                  <Icon size={18} />
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className={styles.tip} sideOffset={7}>
                  {name}
                  <Tooltip.Arrow />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          ))}
      </div>
    </Tooltip.Provider>
  );
}
