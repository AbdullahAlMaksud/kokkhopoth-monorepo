"use client";
import { useActionState, useState } from "react";
import { products, type Product } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveProduct } from "@/server/actions/products";
export function ProductForm({ item }: { item?: Product }) {
  const [error, action, pending] = useActionState(saveProduct, "");
  const [cover, setCover] = useState(
    item?.image.startsWith("/") ? item.image : "/images/astronomy.webp",
  );
  const [custom, setCustom] = useState(
    item?.image.startsWith("https:") ? item.image : "",
  );
  return (
    <form action={action}>
      <h2 className="mb-5 text-xl font-bold">
        {item ? "পণ্য সম্পাদনা" : "নতুন পণ্য"}
      </h2>
      <input type="hidden" name="id" value={item?.id || ""} />
      <fieldset className="editor" disabled={pending}>
        <label className="full">
          পণ্যের নাম
          <Input
            name="name"
            defaultValue={item?.name}
            required
            maxLength={140}
          />
        </label>
        <label>
          ধরন
          <select name="type" defaultValue={item?.type}>
            <option>ই-বুক</option>
            <option>বিজ্ঞান সরঞ্জাম</option>
          </select>
        </label>
        <label>
          দাম (টাকা)
          <Input
            name="price"
            required
            type="number"
            step="0.01"
            min="0"
            max="9999999.99"
            defaultValue={item ? item.price / 100 : undefined}
          />
        </label>
        <label className="full">
          বিবরণ
          <Textarea
            name="description"
            required
            maxLength={5000}
            defaultValue={item?.description}
          />
        </label>
        <label>
          প্রচ্ছদ
          <select
            name="cover"
            value={cover}
            onChange={(e) => setCover(e.target.value)}
          >
            {products.map((p) => (
              <option key={p.image} value={"/images/" + p.image + ".webp"}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          নিজস্ব ছবির HTTPS লিংক (ঐচ্ছিক)
          <Input
            name="custom"
            type="url"
            pattern="https://.*"
            placeholder="https://…"
            maxLength={2048}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
        </label>
        <img
          className="product-preview"
          src={custom.startsWith("https://") ? custom : cover}
          alt="প্রচ্ছদের প্রিভিউ"
          referrerPolicy="no-referrer"
        />
        <div className="full flex gap-3 flex-wrap">
          <Button name="state" value="draft" variant="outline">
            {item?.published ? "প্রকাশ তুলে খসড়ায় রাখুন" : "খসড়া রাখুন"}
          </Button>
          <Button name="state" value="published">
            {item?.published ? "পরিবর্তন প্রকাশ করুন" : "প্রকাশ করুন"}
          </Button>
        </div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
