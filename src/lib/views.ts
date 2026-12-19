import "server-only";
import { createHash } from "node:crypto";
import { article, query } from "./db";
import { videos } from "./content";
import { product } from "./products";

export async function publicTarget(target: string) {
  if (target === "home") return true;
  const [kind, id] = target.split("/");
  if (kind === "products") return !!(await product(id));
  if (kind === "videos" && videos.some((v) => v.id === id)) return true;
  const story = await article(id);
  return kind === "blog" ? !!story : !!story?.video;
}

export async function countView(target: string, visitor: string) {
  const now = Date.now();
  const receipt = createHash("sha256")
    .update(target + ":" + visitor)
    .digest("hex");
  // Only one request may claim a given browser/page window, including concurrent reloads.
  const claimed = await query<{ receipt: string }>(
    "INSERT INTO view_receipts (receipt,expires) VALUES ($1,$2) ON CONFLICT(receipt) DO UPDATE SET expires=excluded.expires WHERE view_receipts.expires <= $3 RETURNING receipt",
    [receipt, now + 30 * 60 * 1000, now],
  );
  const [row] = await query<{ total: number }>(
    claimed.length
      ? "INSERT INTO page_views (target,total) VALUES ($1,1) ON CONFLICT(target) DO UPDATE SET total=page_views.total+1 RETURNING total"
      : "SELECT total FROM page_views WHERE target=$1",
    [target],
  );
  if (Math.random() < 0.025)
    await query("DELETE FROM view_receipts WHERE expires <= $1", [now]);
  return row?.total ?? 0;
}

export async function viewTotals() {
  const rows = await query<{ target: string; total: number }>(
    "SELECT target,total FROM page_views",
  );
  return new Map(rows.map(({ target, total }) => [target, total]));
}
