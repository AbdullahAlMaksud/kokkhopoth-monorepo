import { toNextJsHandler } from "better-auth/next-js";
import { configured, getAuth } from "@/lib/auth";

export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  if (path !== "/api/auth/sign-in/email" && path !== "/api/auth/sign-out")
    return new Response(null, { status: 404 });
  if (!configured) return new Response(null, { status: 503 });
  return toNextJsHandler(getAuth()).POST(request);
}
