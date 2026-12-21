import assert from "node:assert/strict";
import { publicClient, configured } from "../src/lib/supabase/client.ts";
assert(configured, "Set the two public Supabase values");
const db = publicClient();
for (const table of ["articles", "channel_videos", "products"]) {
  const { data, error } = await db.from(table).select("published");
  assert(!error, table + " must be readable");
  assert(
    data.every((x) => x.published === true),
    table + " leaked drafts",
  );
  console.log(table, data.length, "published");
}
for (const table of ["team_members", "inbox", "page_views"]) {
  const { error, data } = await db.from(table).select("*").limit(1);
  assert(
    error?.code === "42501" || data?.length === 0,
    table + " must be restricted",
  );
}
console.log("Anonymous reader permissions passed");
