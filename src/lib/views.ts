import "server-only";
import { publicClient, unwrap } from "./supabase/client";
import { sessionClient } from "./supabase/server";
export async function countView(
  page: string,
  visitor: string,
): Promise<number | null> {
  return unwrap(await publicClient().rpc("kp_count_view", { page, visitor }));
}
export async function viewTotals() {
  const db = await sessionClient();
  const rows = unwrap(await db.from("page_views").select("target,total")) ?? [];
  return new Map<string, number>(rows.map((r) => [r.target, r.total]));
}
