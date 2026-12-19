import { neon } from "@neondatabase/serverless";
import { mkdirSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import { schema } from "./schema.mjs";
import { stories, pins, type Entry, type Story } from "./content";
import { unstable_cache } from "next/cache";

export const hasStorage =
  !!process.env.DATABASE_URL || process.env.NODE_ENV === "development";
let local: DatabaseSync | undefined;
export async function query<T>(
  statement: string,
  values: (string | number)[] = [],
): Promise<T[]> {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    return (await sql.query(statement, values)) as T[];
  }
  if (process.env.NODE_ENV !== "development")
    throw new Error("DATABASE_URL required");
  if (!local) {
    const { DatabaseSync } = await import("node:sqlite");
    mkdirSync(".local", { recursive: true });
    local = new DatabaseSync(".local/kokkhopoth.db");
    for (const ddl of schema) local.exec(ddl);
  }
  // node:sqlite returns null-prototype rows. React needs plain objects.
  return local
    .prepare(statement.replace(/\$\d+/g, "?"))
    .all(...values)
    .map((row) => ({ ...row })) as T[];
}

export async function entries(includeDrafts = false): Promise<Entry[]> {
  const rows = hasStorage
    ? await query<{ payload: string; published: number }>(
        "SELECT payload,published FROM articles " +
          (includeDrafts ? "" : "WHERE published=1 ") +
          "ORDER BY updated DESC LIMIT 100",
      )
    : [];
  return [
    ...rows.map((row) => ({
      story: JSON.parse(row.payload) as Story,
      published: !!row.published,
    })),
    ...stories.map((story) => ({ story, published: true })),
  ];
}
export async function schedule() {
  const rows = hasStorage
    ? await query<{ day: string; story_id: string }>(
        "SELECT day,story_id FROM daily_pins ORDER BY day DESC LIMIT 365",
      )
    : [];
  return {
    ...pins,
    ...Object.fromEntries(rows.map((r) => [r.day, r.story_id])),
  } as Record<string, string>;
}
export async function saveEntry(entry: Entry) {
  await query(
    "INSERT INTO articles (id,payload,published,updated) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO UPDATE SET payload=excluded.payload,published=excluded.published,updated=excluded.updated",
    [
      entry.story.id,
      JSON.stringify(entry.story),
      Number(entry.published),
      new Date().toISOString(),
    ],
  );
}
export async function article(id: string): Promise<Story | undefined> {
  const example = stories.find((s) => s.id === id);
  if (example || !hasStorage) return example;
  const [row] = await query<{ payload: string }>(
    "SELECT payload FROM articles WHERE id=$1 AND published=1",
    [id],
  );
  return row ? JSON.parse(row.payload) : undefined;
}
export type FeedItem = { url: string; source: string; title: string };
export async function inbox() {
  return hasStorage
    ? query<FeedItem>(
        "SELECT title,source,url FROM inbox ORDER BY added DESC LIMIT 60",
      )
    : [];
}
async function loadPublicData() {
  const [items, calendar] = await Promise.all([entries(), schedule()]);
  return {
    items: items.map(({ story }) => ({
      ...story,
      paragraphs: story.paragraphs.slice(0, 2),
    })),
    calendar,
  };
}

export const publicData =
  process.env.NODE_ENV === "development"
    ? loadPublicData
    : unstable_cache(
        loadPublicData,
        [
          "public-news",
          hasStorage ? "postgres" : "samples",
          JSON.stringify({ stories, pins }),
        ],
        { tags: ["news"], revalidate: 3600 },
      );

// The archive needs only card metadata and an excerpt, including for older posts.
async function loadArchive(): Promise<Story[]> {
  const projection = process.env.DATABASE_URL
    ? "payload::jsonb - 'paragraphs' AS card, left(payload::jsonb->'paragraphs'->>0, 240) AS excerpt"
    : "json_remove(payload,'$.paragraphs') AS card, substr(json_extract(payload,'$.paragraphs[0]'),1,240) AS excerpt";
  const rows = hasStorage
    ? await query<{
        card: string | Omit<Story, "paragraphs">;
        excerpt: string;
      }>(
        "SELECT " +
          projection +
          " FROM articles WHERE published=1 ORDER BY updated DESC, id",
      )
    : [];
  return [
    ...rows.map(({ card, excerpt }) => ({
      ...(typeof card === "string" ? JSON.parse(card) : card),
      paragraphs: [excerpt],
    })),
    ...stories.map((s) => ({
      ...s,
      paragraphs: [s.paragraphs[0].slice(0, 240)],
    })),
  ];
}
export const archive =
  process.env.NODE_ENV === "development"
    ? loadArchive
    : unstable_cache(
        loadArchive,
        [
          "archive",
          hasStorage ? "postgres" : "samples",
          JSON.stringify(stories),
        ],
        { tags: ["news"], revalidate: 3600 },
      );
