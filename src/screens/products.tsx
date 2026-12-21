import { redirect } from "next/navigation";
import { ProductGrid } from "@/components/products";
import { catalog } from "@/lib/products";
export const metadata = { title: "ই-বুক ও বিজ্ঞান সরঞ্জাম" };
export default async function Products() {
  const items = await catalog();
  if (!items.length) redirect("/video-service");
  return (
    <main className="block">
      <div className="section-head">
        <h1>ই-বুক ও বিজ্ঞান সরঞ্জাম</h1>
      </div>
      <ProductGrid items={items} />
    </main>
  );
}
