import { channelClips } from "@/lib/channel-videos";
import { archive } from "@/lib/db";
import { videoList } from "@/lib/videos";
import { VideoGrid } from "@/components/video";

export const metadata = { title: "ভিডিও" };
export const revalidate = 3600;
export default async function VideosPage() {
  const clips = videoList(await archive(), await channelClips());
  return (
    <main className="block">
      <div className="section-head">
        <h1>সব ভিডিও</h1>
      </div>
      <VideoGrid clips={clips} />
    </main>
  );
}
