import "server-only";
import { z } from "zod";
import { configured, unwrap } from "./supabase/client";
import { reader } from "./supabase/server";
import type { Product } from "./catalog";
const fields = "id,name,type,description,image,price,published";
export async function catalog(
  includeDrafts = false,
  featured = false,
): Promise<Product[]> {
  if (!configured) return [];
  let q = (await reader(includeDrafts))
    .from("products")
    .select(fields)
    .order("updated", { ascending: false })
    .order("id");
  if (!includeDrafts) q = q.eq("published", true);
  if (featured) q = q.limit(3);
  return unwrap(await q) ?? [];
}
export async function product(
  id: string,
  includeDrafts = false,
): Promise<Product | undefined> {
  if (!configured || !z.uuid().safeParse(id).success) return;
  let q = (await reader(includeDrafts))
    .from("products")
    .select(fields)
    .eq("id", id);
  if (!includeDrafts) q = q.eq("published", true);
  return unwrap(await q.maybeSingle()) ?? undefined;
}
