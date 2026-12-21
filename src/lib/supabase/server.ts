import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { configured, key, url, publicClient } from "./client";
export const sessionClient = cache(async () => {
  if (!configured) throw Error("Supabase settings missing");
  const store = await cookies();
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      secure: !!process.env.VERCEL,
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values)
            store.set(name, value, options);
        } catch (error) {
          // Server Components are read-only. The proxy persists refreshed cookies.
          if (!(
            error instanceof Error &&
            error.message.includes("Cookies can only be modified")
          ))
            throw error;
        }
      },
    },
  });
});
// Reader queries always use the anonymous role, including for signed-in editors.
export async function reader(includeDrafts = false) {
  return includeDrafts ? sessionClient() : publicClient();
}
