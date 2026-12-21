"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAccess } from "@/server/access";
import { sessionClient } from "@/lib/supabase/server";
import { unwrap } from "@/lib/supabase/client";
import { products } from "@/lib/catalog";

const covers = products.map((p) => "/images/" + p.image + ".webp");
const fields = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1).max(140),
  type: z.enum(["ই-বুক", "বিজ্ঞান সরঞ্জাম"]),
  description: z.string().trim().min(1).max(5000),
  price: z
    .string()
    .regex(/^\d{1,7}(\.\d{1,2})?$/)
    .transform((n) => Math.round(Number(n) * 100)),
  image: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (s) =>
        covers.includes(s) ||
        (/^https:\/\//.test(s) &&
          URL.canParse(s) &&
          !new URL(s).username &&
          !new URL(s).password),
    ),
  state: z.enum(["draft", "published"]),
});
export async function saveProduct(_previous: string, form: FormData) {
  await checkAccess("/admin/products");
  const result = fields.safeParse({
    ...Object.fromEntries(form),
    image: String(form.get("custom") || "").trim() || form.get("cover"),
  });
  if (!result.success)
    return "নাম, বিবরণ, দাম ও ছবির লিংক যাচাই করুন। দাম সর্বোচ্চ ৭ অঙ্ক ও দশমিকের পর ২ অঙ্ক হতে পারে।";
  const data = result.data;
  const id = data.id || crypto.randomUUID();
  const db = await sessionClient();
  const { state, ...rest } = data;
  const values = {
    ...rest,
    id,
    published: state === "published",
    updated: new Date().toISOString(),
  };
  const table = db.from("products");
  const rows = unwrap(
    await (
      data.id ? table.update(values).eq("id", id) : table.insert(values)
    ).select("id"),
  );
  if (!rows?.length) return "পণ্যটি পাওয়া যায়নি।";
  for (const path of [
    "/",
    "/products",
    "/products/" + id,
    "/admin/products",
    "/admin/products/" + id + "/edit",
  ])
    revalidatePath(path);
  redirect("/admin/products");
}
