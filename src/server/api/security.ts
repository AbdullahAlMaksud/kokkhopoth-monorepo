import { z } from "zod";
import { currentMember } from "@/lib/auth";
import { sessionClient } from "@/lib/supabase/server";
import { publicClient } from "@/lib/supabase/client";
import { fail, reply, validate } from "../security/response";
const role = z.enum(["editor", "viewer"]);
const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("change"),
    password: z.string().min(1).max(128),
    newPassword: z.string().min(16).max(128),
  }),
  z.object({
    action: z.literal("add"),
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
    role,
  }),
  z.object({
    action: z.literal("role"),
    id: z.uuid(),
    role: role.or(z.literal("disabled")),
  }),
]);
export async function POST(request: Request) {
  const invalid = validate(request);
  if (invalid) return invalid;
  const member = await currentMember();
  if (!member) return fail("আবার লগইন করুন।", 401);
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("প্রয়োজনীয় তথ্য ও পাসওয়ার্ডের দৈর্ঘ্য যাচাই করুন।");
  const db = await sessionClient();
  const data = body.data;
  if (data.action === "change") {
    if (data.password === data.newPassword)
      return fail("নতুন পাসওয়ার্ডটি ভিন্ন হতে হবে।");
    const check = publicClient();
    const verified = await check.auth.signInWithPassword({
      email: member.email,
      password: data.password,
    });
    if (verified.error || verified.data.user?.id !== member.id)
      return fail(
        "বর্তমান পাসওয়ার্ড যাচাই করা যায়নি।",
        verified.error?.status === 429 ? 429 : 403,
      );
    await check.auth.signOut({ scope: "local" });
    const { error } = await db.auth.updateUser({
      password: data.newPassword,
      current_password: data.password,
    });
    if (error) return fail("পাসওয়ার্ড বদলানো যায়নি। আবার লগইন করে চেষ্টা করুন।");
    await db.auth.signOut({ scope: "others" });
    return reply({ ok: true });
  }
  if (member.role !== "owner") return fail("শুধু মালিক এই কাজ করতে পারেন।", 403);
  if (data.action === "role" && member.id === data.id)
    return fail("মালিকের রোল বদলানো যাবে না।", 403);
  const { error } =
    data.action === "add"
      ? await db.rpc("kp_add_member", {
          member_email: data.email,
          member_name: data.name,
          member_role: data.role,
        })
      : await db.rpc("kp_set_role", {
          member_id: data.id,
          member_role: data.role,
        });
  if (error) {
    if (error.code === "23505")
      return fail("এই সদস্যকে আগেই যোগ করা হয়েছে।", 409);
    if (error.code === "P0002")
      return fail(
        "সদস্য পাওয়া যায়নি। আগে Supabase Auth থেকে আমন্ত্রণ জানান।",
        404,
      );
    return fail("রোল সেভ করা যায়নি।", 403);
  }
  return reply({ ok: true });
}
