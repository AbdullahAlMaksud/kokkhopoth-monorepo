import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { configured, key, url } from "@/lib/supabase/client";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (
    !configured ||
    !request.cookies.getAll().some((c) => c.name.startsWith("sb-"))
  )
    return response;
  const client = createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      secure: !!process.env.VERCEL,
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values, headers) {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values)
          response.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(headers ?? {}))
          response.headers.set(k, v);
      },
    },
  });
  await client.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/studio/:path*",
    "/api/auth/:path*",
  ],
};
