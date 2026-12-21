import { createClient } from "@supabase/supabase-js";
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
export const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
export const configured =
  /^sb_publishable_[\w-]+$/.test(key) &&
  URL.canParse(url) &&
  (new URL(url).protocol === "https:" ||
    ["localhost", "127.0.0.1"].includes(new URL(url).hostname));

export function publicClient() {
  if (!configured) throw Error("Supabase settings missing");
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
      flowType: "implicit",
    },
  });
}

export function unwrap<T>({
  data,
  error,
}: {
  data: T;
  error: { code?: string } | null;
}) {
  if (error)
    throw new Error(
      "Supabase query failed (" + (error.code ?? "unavailable") + ")",
    );
  return data;
}
