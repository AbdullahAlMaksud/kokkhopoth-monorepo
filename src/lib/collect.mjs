import { collect, feeds } from "./feeds.mjs";

/** @param {import("@supabase/supabase-js").SupabaseClient} db */
export async function refreshFeed(db) {
  const results = await collect();
  const failed = feeds
    .filter((_, i) => results[i].status === "rejected")
    .map(([name]) => name);
  const rows = results.flatMap((r) =>
    r.status === "fulfilled" ? r.value : [],
  );
  if (!rows.length) return { added: 0, failed };
  const { data, error } = await db
    .from("inbox")
    .upsert(rows, { onConflict: "url", ignoreDuplicates: true })
    .select("url");
  if (error) throw Error("Failed to collect news");
  return { added: data.length, failed };
}
