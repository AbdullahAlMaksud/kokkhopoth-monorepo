import { cache } from "react";
import { BrowseButton } from "@/components/browse-button";
import { notFound } from "next/navigation";
import { product } from "@/lib/products";
import { priceLabel } from "@/lib/catalog";
import { ViewCount } from "@/components/view-count";
const get = cache(product);
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const item = await get((await params).id);
  return { title: item?.name, description: item?.description.slice(0, 160) };
}
export default async function ProductPage({ params }: Props) {
  const item = await get((await params).id);
  if (!item) notFound();
  return (
    <main className="block product-detail">
      <img src={item.image} alt={item.name} referrerPolicy="no-referrer" />
      <article>
        <BrowseButton href="/products" back>
          সব পণ্য
        </BrowseButton>
        <p>{item.type}</p>
        <h1>{item.name}</h1>
        <ViewCount target={"products/" + item.id} />
        <strong>{priceLabel(item.price)}</strong>
        <p className="whitespace-pre-line">{item.description}</p>
        <small>অনলাইনে অর্ডার নেওয়া এখনও শুরু হয়নি।</small>
      </article>
    </main>
  );
}
