"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAccess } from "@/server/access";
import { query } from "@/lib/db";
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
  const values = [
    data.name,
    data.type,
    data.description,
    data.image,
    data.price,
    Number(data.state === "published"),
    new Date().toISOString(),
    id,
  ];
  const rows = await query<{ id: string }>(
    data.id
      ? "UPDATE products SET name=$1,type=$2,description=$3,image=$4,price=$5,published=$6,updated=$7 WHERE id=$8 RETURNING id"
      : "INSERT INTO products(name,type,description,image,price,published,updated,id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id",
    values,
  );
  if (!rows.length) return "পণ্যটি পাওয়া যায়নি।";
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
