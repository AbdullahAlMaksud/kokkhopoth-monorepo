import Link from "next/link";
import { Button } from "@/components/ui/button";
import { catalog } from "@/lib/products";
import { priceLabel } from "@/lib/catalog";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
export const metadata = { title: "পণ্য ব্যবস্থাপনা" };
export default async function ProductAdmin() {
  await checkAccess("/admin/products");
  const items = await catalog(true);
  return (
    <Screen section="products">
      <div className="desk-row">
        <h2>ই-বুক ও বিজ্ঞান সরঞ্জাম</h2>
        <Button asChild>
          <Link href="/admin/products/new">+ নতুন পণ্য</Link>
        </Button>
      </div>
      {!items.length && (
        <p>
          পণ্য প্রকাশ করলে হোমপেজে সর্বশেষ তিনটি এবং পণ্যের তালিকায় সবগুলো দেখা যাবে।
        </p>
      )}
      {items.map((item) => (
        <div key={item.id} className="desk-row entry">
          <div>
            <small>
              {item.published ? "প্রকাশিত" : "খসড়া"} · {item.type} ·{" "}
              {priceLabel(item.price)}
            </small>
            <h2>{item.name}</h2>
          </div>
          {item.published && <Link href={"/products/" + item.id}>দেখুন</Link>}
          <Button asChild variant="outline">
            <Link href={"/admin/products/" + item.id + "/edit"}>সম্পাদনা</Link>
          </Button>
        </div>
      ))}
    </Screen>
  );
}
