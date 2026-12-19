import { FeaturedProducts } from "@/components/products";
import { publicData } from "@/lib/db";
import { Daily } from "@/components/magazine";
export const revalidate = 3600;
export default async function Home() {
  const { items, calendar } = await publicData();
  return (
    <Daily items={items} calendar={calendar} initial={new Date().toISOString()}>
      <FeaturedProducts />
    </Daily>
  );
}
