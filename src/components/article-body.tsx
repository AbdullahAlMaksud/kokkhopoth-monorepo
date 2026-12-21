import type { ReactNode } from "react";
import type { JSONContent } from "@tiptap/core";
import type { Story } from "@/lib/content";
import { articleBody } from "@/lib/rich-text";
import styles from "./prose.module.css";
function render(node: JSONContent, index: number): ReactNode {
  const children = node.content?.map(render);
  switch (node.type) {
    case "paragraph":
      return <p key={index}>{children}</p>;
    case "heading":
      return node.attrs?.level === 3 ? (
        <h3 key={index}>{children}</h3>
      ) : (
        <h2 key={index}>{children}</h2>
      );
    case "blockquote":
      return <blockquote key={index}>{children}</blockquote>;
    case "bulletList":
      return <ul key={index}>{children}</ul>;
    case "orderedList":
      return (
        <ol key={index} start={node.attrs?.start}>
          {children}
        </ol>
      );
    case "listItem":
      return <li key={index}>{children}</li>;
    case "hardBreak":
      return <br key={index} />;
    case "text": {
      let text: ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = <strong>{text}</strong>;
        if (mark.type === "italic") text = <em>{text}</em>;
        if (mark.type === "underline") text = <u>{text}</u>;
        if (mark.type === "strike") text = <s>{text}</s>;
        if (mark.type === "link")
          text = (
            <a href={mark.attrs?.href} rel="noopener noreferrer">
              {text}
            </a>
          );
      }
      return <span key={index}>{text}</span>;
    }
  }
}
export function ArticleBody({ story }: { story: Story }) {
  const doc = story.richText && articleBody(story.richText);
  if (!doc) return story.paragraphs.map((line, i) => <p key={i}>{line}</p>);
  return (
    <div className={styles.prose}>{doc.richText.content?.map(render)}</div>
  );
}
