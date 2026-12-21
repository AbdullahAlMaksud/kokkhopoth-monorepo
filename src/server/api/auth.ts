import { z } from "zod";
import { configured, publicClient } from "@/lib/supabase/client";
import { sessionClient } from "@/lib/supabase/server";
import { memberFor } from "@/lib/auth";
import { fail, reply, validate } from "@/server/security/response";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const login = z.object({ email, password: z.string().min(1).max(128) });
export async function POST(request: Request) {
  const invalid = validate(request);
  if (invalid) return invalid;
  const { pathname } = new URL(request.url);
  const origin = request.headers.get("origin")!;
  if (
    ![
      "/api/auth/sign-in/email",
      "/api/auth/sign-out",
      "/api/auth/reset-password",
      "/api/auth/request-password-reset",
    ].includes(pathname)
  )
    return new Response(null, { status: 404 });
  if (!configured) return fail("লগইন আপাতত বন্ধ আছে।", 503);
  const body = await request.json().catch(() => null);
  if (pathname === "/api/auth/request-password-reset") {
    const parsed = email.safeParse(body?.email);
    if (!parsed.success) return fail("ইমেইল ঠিকানাটি যাচাই করুন।");
    const { error } = await publicClient().auth.resetPasswordForEmail(
      parsed.data,
      { redirectTo: origin + "/admin/forgot-password" },
    );
    if (error?.status === 429) return fail("কিছুক্ষণ পরে আবার চেষ্টা করুন।", 429);
    if (error && (error.status ?? 500) >= 500)
      return fail("ইমেইল পাঠানো যায়নি। পরে চেষ্টা করুন।", 503);
    return reply({ ok: true });
  }
  if (pathname === "/api/auth/reset-password") {
    const grant = z
      .object({
        access_token: z.string().min(20).max(5000),
        refresh_token: z.string().min(5).max(512),
        newPassword: z.string().min(16).max(128),
      })
      .safeParse(body);
    if (!grant.success) return fail("পাসওয়ার্ড ও লিংক যাচাই করুন।");
    const { newPassword, ...session } = grant.data;
    // Keep the email-link session isolated from the browser's current admin login.
    const auth = publicClient().auth;
    const result = await auth.setSession(session);
    if (result.error || !result.data.user) return fail("লিংকটি আর কার্যকর নেই।");
    const { error } = await auth.updateUser({ password: newPassword });
    if (error) return fail("নতুন পাসওয়ার্ড ও লিংক যাচাই করুন।");
    await auth.signOut({ scope: "global" });
    return reply({ ok: true });
  }
  const db = await sessionClient();
  if (pathname === "/api/auth/sign-out") {
    await db.auth.signOut({ scope: "local" });
    return reply({ ok: true });
  }
  const parsed = login.safeParse(body);
  if (!parsed.success) return fail("ইমেইল ও পাসওয়ার্ড যাচাই করুন।");
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return fail("লগইন হয়নি।", error.status === 429 ? 429 : 401);
  if (!(await memberFor(db))) {
    await db.auth.signOut({ scope: "local" });
    return fail("প্রবেশের অনুমতি নেই।", 403);
  }
  return reply({ ok: true });
}
