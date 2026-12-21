import { stories, pins, type Entry, type Story } from "./content";
import { unstable_cache } from "next/cache";
import { configured, publicClient, unwrap, url } from "./supabase/client";
import { reader, sessionClient } from "./supabase/server";
export const hasStorage = configured;
export async function entries(
  includeDrafts = false,
  limit = 100,
): Promise<Entry[]> {
  if (!configured) return stories.map((story) => ({ story, published: true }));
  const db = await reader(includeDrafts);
  let request = db
    .from("articles")
    .select("payload,published")
    .order("updated", { ascending: false })
    .order("id");
  if (!includeDrafts) request = request.eq("published", true);
  const rows = unwrap(await request.limit(limit)) ?? [];
  return rows.map((row) => ({
    story: row.payload as Story,
    published: row.published,
  }));
}
export async function schedule() {
  if (!configured) return pins;
  const rows =
    unwrap(
      await publicClient()
        .from("daily_pins")
        .select("day,story_id")
        .order("day", { ascending: false })
        .limit(365),
    ) ?? [];
  return Object.fromEntries(rows.map((r) => [r.day, r.story_id])) as Record<
    string,
    string
  >;
}
export async function saveEntry({ story, published }: Entry) {
  const db = await sessionClient();
  unwrap(
    await db.from("articles").upsert({
      id: story.id,
      payload: story,
      published,
      updated: new Date().toISOString(),
    }),
  );
}
export async function findEntry(
  id: string,
  includeDrafts = false,
): Promise<Entry | undefined> {
  if (!configured) {
    const story = stories.find((s) => s.id === id);
    return story ? { story, published: true } : undefined;
  }
  const db = await reader(includeDrafts);
  let request = db.from("articles").select("payload,published").eq("id", id);
  if (!includeDrafts) request = request.eq("published", true);
  const row = unwrap(await request.maybeSingle());
  if (row) return { story: row.payload, published: row.published };
}
export async function article(id: string): Promise<Story | undefined> {
  return (await findEntry(id))?.story;
}
export type FeedItem = { url: string; source: string; title: string };
export async function inbox(source?: string): Promise<FeedItem[]> {
  if (!configured) return [];
  const db = await sessionClient();
  let request = db
    .from("inbox")
    .select("title,source,url")
    .order("added", { ascending: false });
  if (source) request = request.eq("url", source);
  return unwrap(await request.limit(60)) ?? [];
}
async function loadPublicData() {
  const [items, calendar] = await Promise.all([entries(), schedule()]);
  return {
    items: items.map(({ story }) => ({
      ...story,
      richText: undefined,
      paragraphs: story.paragraphs.slice(0, 2),
    })),
    calendar,
  };
}
async function loadArchive(): Promise<Story[]> {
  const result: Story[] = [];
  if (!configured)
    return stories.map((s) => ({
      ...s,
      paragraphs: [s.paragraphs[0].slice(0, 240)],
    }));
  const db = publicClient();
  for (let start = 0; ; start += 100) {
    const rows =
      unwrap(
        await db
          .from("articles")
          .select("payload")
          .eq("published", true)
          .order("updated", { ascending: false })
          .order("id")
          .range(start, start + 99),
      ) ?? [];
    for (const { payload } of rows)
      result.push({
        ...payload,
        richText: undefined,
        paragraphs: [payload.paragraphs[0]?.slice(0, 240) ?? ""],
      });
    if (rows.length < 100) return result;
  }
}
const cacheKey = configured ? url : "bundled";
export const publicData =
  process.env.NODE_ENV === "development"
    ? loadPublicData
    : unstable_cache(loadPublicData, ["public-news", cacheKey], {
        tags: ["news"],
        revalidate: 3600,
      });
export const archive =
  process.env.NODE_ENV === "development"
    ? loadArchive
    : unstable_cache(loadArchive, ["archive", cacheKey], {
        tags: ["news"],
        revalidate: 3600,
      });
