import { collect, feeds } from "./feeds.mjs";

/**
 * Run one batch and stop. The editor and standalone worker share the same
 * insert so duplicate links are harmless even when two runs overlap.
 * @param {(statement: string, values: string[]) => Promise<unknown[]>} query
 */
export async function refreshFeed(query) {
  const results = await collect();
  const failed = feeds
    .filter((_, i) => results[i].status === "rejected")
    .map(([name]) => name);
  const rows = results.flatMap((r) =>
    r.status === "fulfilled" ? r.value : [],
  );
  if (!rows.length) return { added: 0, failed };
  const args = [];
  const added = new Date().toISOString();
  const values = rows.map(
    ({ url, title, source }) =>
      "(" +
      [url, title, source, added]
        .map((value) => "$" + args.push(value))
        .join(",") +
      ")",
  );
  const inserted = await query(
    "INSERT INTO inbox(url,title,source,added) VALUES " +
      values.join(",") +
      " ON CONFLICT (url) DO NOTHING RETURNING url",
    args,
  );
  return { added: inserted.length, failed };
}
