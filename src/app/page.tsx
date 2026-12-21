import { channelClips } from "@/lib/channel-videos";
import { FeaturedProducts } from "@/components/products";
import { publicData } from "@/lib/db";
import { Daily } from "@/components/magazine";
export const revalidate = 3600;
export default async function Home() {
  const [{ items, calendar }, clips] = await Promise.all([
    publicData(),
    channelClips(),
  ]);
  return (
    <Daily
      channel={clips}
      items={items}
      calendar={calendar}
      initial={new Date().toISOString()}
    >
      <FeaturedProducts />
    </Daily>
  );
}
