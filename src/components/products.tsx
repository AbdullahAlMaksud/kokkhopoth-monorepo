import { BrowseButton } from "@/components/browse-button";
import Link from "next/link";
import { catalog } from "@/lib/products";
import { priceLabel, type Product } from "@/lib/catalog";

export function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length)
    return (
      <div className="empty">
        <p>এখনও কোনো পণ্য প্রকাশ করা হয়নি।</p>
        <BrowseButton href="/blog">বিজ্ঞান ও প্রযুক্তির লেখা পড়ুন</BrowseButton>
      </div>
    );
  return (
    <div className="articles">
      {items.map((item) => (
        <article key={item.id} className="post product-card">
          <Link href={"/products/" + item.id}>
            <img
              src={item.image}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div>
              <small>{item.type}</small>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <strong>{priceLabel(item.price)}</strong>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
export async function FeaturedProducts() {
  const items = await catalog(false, true);
  if (!items.length) return null;
  return (
    <section className="block featured-products">
      <div className="section-head">
        <h2>বই ও বিজ্ঞান সরঞ্জাম</h2>
        <BrowseButton href="/products">সব পণ্য</BrowseButton>
      </div>
      <ProductGrid items={items} />
    </section>
  );
}
