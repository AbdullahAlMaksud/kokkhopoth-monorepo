import type { JSONContent } from "@tiptap/core";
export function fromText(body: string): JSONContent {
  const lines = body.split(/\r?\n/).filter((line) => line.trim());
  return {
    type: "doc",
    content: lines.length
      ? lines.map((text) => ({
          type: "paragraph",
          content: [{ type: "text", text }],
        }))
      : [{ type: "paragraph" }],
  };
}
export function webLink(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length > 2048 ||
    !/^https?:\/\//i.test(value) ||
    !URL.canParse(value)
  )
    return false;
  const url = new URL(value);
  return !url.username && !url.password;
}
const blocks = [
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "blockquote",
];
const children: Record<string, string[]> = {
  doc: blocks,
  paragraph: ["text", "hardBreak"],
  heading: ["text", "hardBreak"],
  blockquote: blocks,
  listItem: blocks,
  bulletList: ["listItem"],
  orderedList: ["listItem"],
};
// Validate a bounded tree and copy only attributes that the reader supports.
export function articleBody(input: unknown) {
  const paragraphs: string[] = [];
  let remaining = 7500;
  function visit(raw: unknown, allowed: string[], depth: number): JSONContent {
    if (depth > 12 || --remaining < 0 || !raw || typeof raw !== "object")
      throw Error();
    const { type, content, attrs, marks, text } = raw as JSONContent;
    if (!type || !allowed.includes(type)) throw Error();
    if (type === "hardBreak") return { type };
    if (type === "text") {
      if (typeof text !== "string" || !text.length || text.length > 60000)
        throw Error();
      const result: JSONContent = { type, text };
      if (marks) {
        if (!Array.isArray(marks) || marks.length > 5) throw Error();
        result.marks = marks.map((mark) => {
          if (["bold", "italic", "underline", "strike"].includes(mark.type))
            return { type: mark.type };
          if (mark.type === "link" && webLink(mark.attrs?.href))
            return { type: "link", attrs: { href: mark.attrs.href } };
          throw Error();
        });
      }
      return result;
    }
    if (content !== undefined && !Array.isArray(content)) throw Error();
    const nodes = (content ?? []).map((node) =>
      visit(node, children[type], depth + 1),
    );
    const result: JSONContent = { type, content: nodes };
    if (type === "heading") {
      if (attrs?.level !== 2 && attrs?.level !== 3) throw Error();
      result.attrs = { level: attrs.level };
    }
    if (type === "orderedList")
      result.attrs = {
        start:
          Number.isSafeInteger(attrs?.start) && attrs!.start > 0
            ? attrs!.start
            : 1,
      };
    if (type === "paragraph" || type === "heading") {
      const line = nodes
        .map((node) => node.text ?? "\n")
        .join("")
        .trim();
      if (line) paragraphs.push(line);
    } else if (
      !nodes.length ||
      (type === "listItem" && nodes[0].type !== "paragraph")
    )
      throw Error();
    return result;
  }
  try {
    const richText = visit(input, ["doc"], 0);
    if (
      !paragraphs.length ||
      paragraphs.join("\n").length > 60000 ||
      JSON.stringify(richText).length > 350000
    )
      return;
    return { richText, paragraphs };
  } catch {
    return;
  }
}
