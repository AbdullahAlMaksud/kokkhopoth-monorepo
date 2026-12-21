"use client";
import { ArticleBody } from "./article-body";
import { useReading, path, image } from "./use-reading";
import { ViewCount } from "./view-count";
import { Player } from "./video";
import { BrowseButton } from "@/components/browse-button";
import Link from "next/link";
import type { Story } from "@/lib/content";
export function ArticleGrid({
  items,
  savedOnly = false,
}: {
  items: Story[];
  savedOnly?: boolean;
}) {
  const { saved, loaded, bookmark, notice } = useReading();
  if (savedOnly && !loaded) return <p>তালিকা খুলছে…</p>;
  const rows = savedOnly ? items.filter((s) => saved.includes(s.id)) : items;
  if (!rows.length)
    return (
      <div className="empty">
        <p>
          {savedOnly
            ? "এখনও কোনো লেখা সংরক্ষণ করেননি।"
            : "কোনো লেখা পাওয়া যায়নি।"}
        </p>
        <BrowseButton href="/blog" prominent>
          সব লেখা দেখুন
        </BrowseButton>
        {notice}
      </div>
    );
  return (
    <>
      <div className="articles">
        {rows.map((s) => (
          <article className="post" key={s.id}>
            <Link href={path(s)}>
              <img src={image(s.image)} loading="lazy" alt="" />
              <div>
                <small>{s.category}</small>
                <h3>{s.title}</h3>
                <p>{s.paragraphs[0]}</p>
              </div>
            </Link>
            {bookmark(s)}
          </article>
        ))}
      </div>
      {notice}
    </>
  );
}
export function Reader({ story: s }: { story: Story }) {
  const { actions, notice } = useReading();
  return (
    <>
      <main className="reading">
        <small>{s.category}</small>
        <h1>{s.title}</h1>
        <ViewCount target={"blog/" + s.id} />
        {actions(s)}
        <img src={image(s.image)} alt="" />
        <ArticleBody story={s} />
        {s.video && <Player url={s.video} title={s.title} />}
        <a className="citation" target="_blank" rel="noopener" href={s.url}>
          মূল সূত্র · {s.source}
        </a>
        <BrowseButton href="/blog" prominent>
          আরও লেখা পড়ুন
        </BrowseButton>
      </main>
      {notice}
    </>
  );
}
