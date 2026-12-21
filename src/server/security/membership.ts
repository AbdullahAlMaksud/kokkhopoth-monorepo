import "server-only";
import { sessionClient } from "@/lib/supabase/server";
import { unwrap } from "@/lib/supabase/client";
import type { Person } from "@/lib/roles";

export async function members(): Promise<Person[]> {
  const db = await sessionClient();
  return (
    unwrap(
      await db
        .from("team_members")
        .select("id,name,email,role")
        .neq("role", "owner")
        .order("name"),
    ) ?? []
  );
}
