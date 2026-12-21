import { ArrowUpRight } from "lucide-react";
import styles from "./studio.module.css";
export type Draft = { id: string; title: string; script: string };

export function DraftSources({
  sources,
  onChoose,
}: {
  sources: Draft[];
  onChoose: (draft: Draft) => void;
}) {
  const [current] = sources;
  return (
    <div className={styles.sources}>
      <small>বাছাই করা লেখা</small>
      <a
        className={styles.link}
        target="_blank"
        rel="noreferrer"
        href={"/blog/" + current.id}
      >
        {current.title}{" "}
        <ArrowUpRight size={15} className="inline" aria-hidden="true" />
      </a>
      {sources.length > 1 && (
        <details>
          <summary>অন্য লেখা থেকে খসড়া নিন</summary>
          {sources.slice(1).map((s) => (
            <button key={s.id} type="button" onClick={() => onChoose(s)}>
              {s.title}
            </button>
          ))}
        </details>
      )}
    </div>
  );
}
