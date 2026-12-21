import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { configured } from "./supabase/client";
import { sessionClient } from "./supabase/server";
import type { ActiveRole } from "./roles";
export { configured };
export async function memberFor(db: SupabaseClient) {
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user?.email || !user.email_confirmed_at) return null;
  const { data } = await db
    .from("team_members")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (!data || !["owner", "editor", "viewer"].includes(data.role)) return null;
  return { id: user.id, email: user.email, role: data.role as ActiveRole };
}
export const currentMember = cache(async () =>
  configured ? memberFor(await sessionClient()) : null,
);
export async function authorized() {
  const member = await currentMember();
  return !!member && member.role !== "viewer";
}
export async function clearSession() {
  if (configured)
    await (await sessionClient()).auth.signOut({ scope: "local" });
}
