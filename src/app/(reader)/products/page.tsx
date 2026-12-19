import { ProductGrid } from "@/components/products";
import { catalog } from "@/lib/products";
export const metadata = { title: "ই-বুক ও বিজ্ঞান সরঞ্জাম" };
export const revalidate = 3600;
export default async function Products() {
  return (
    <main className="block">
      <div className="section-head">
        <h1>ই-বুক ও বিজ্ঞান সরঞ্জাম</h1>
      </div>
      <ProductGrid items={await catalog()} />
    </main>
  );
}
