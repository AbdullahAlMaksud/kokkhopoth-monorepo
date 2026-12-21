import { BrowseButton } from "@/components/browse-button";
import Link from "next/link";
import { Search } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleGrid } from "./magazine";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { archive } from "@/lib/db";

export type ArchiveProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function Archive({
  searchParams,
  search = false,
}: ArchiveProps & { search?: boolean }) {
  const params = await searchParams;
  const term =
    search && typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const category =
    !search && typeof params.category === "string" ? params.category : "";
  const page = Number(params.page ?? 1);
  const items = await archive();
  const categories = [...new Set(items.map((s) => s.category))];
  const rows = items.filter(
    (s) =>
      (!category || s.category === category) &&
      (s.title + " " + s.category)
        .normalize()
        .toLowerCase()
        .includes(term.normalize().toLowerCase()),
  );
  const total = Math.max(1, Math.ceil(rows.length / 9));
  if (!Number.isInteger(page) || page < 1 || page > total) notFound();
  const url = (n: number, topic = category) => {
    const qs = new URLSearchParams();
    if (term) qs.set("q", term);
    if (topic) qs.set("category", topic);
    if (n > 1) qs.set("page", String(n));
    return (search ? "/search" : "/blog") + (qs.size ? "?" + qs : "");
  };
  return (
    <main className="block">
      <div className="section-head">
        <h1>{search ? "লেখা খুঁজুন" : "সব লেখা"}</h1>
        {!search && (
          <div className="filters">
            {["", ...categories].map((name) => (
              <Button key={name} asChild variant="outline">
                <Link
                  aria-current={category === name ? "page" : undefined}
                  href={url(1, name)}
                >
                  {name || "সব"}
                </Link>
              </Button>
            ))}
          </div>
        )}
      </div>
      {search && (
        <form action="/search" className="lookup" role="search">
          <Input
            type="search"
            key={term}
            name="q"
            defaultValue={term}
            maxLength={120}
            aria-label="শিরোনাম বা বিষয়"
            placeholder="শিরোনাম বা বিষয় লিখুন"
          />
          <Button type="submit">
            <Search />
            খুঁজুন
          </Button>
        </form>
      )}
      <ArticleGrid items={rows.slice((page - 1) * 9, page * 9)} />
      {total > 1 && (
        <div className="browse">
          {page > 1 && (
            <BrowseButton href={url(page - 1)} back>
              আগের পাতা
            </BrowseButton>
          )}
          <span>
            {page.toLocaleString("bn")} / {total.toLocaleString("bn")}
          </span>
          {page < total && (
            <BrowseButton href={url(page + 1)}>পরের পাতা</BrowseButton>
          )}
        </div>
      )}
    </main>
  );
}
