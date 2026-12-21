import { channelClips, channelClip } from "@/lib/channel-videos";
import { ViewCount } from "@/components/view-count";
import { BrowseButton } from "@/components/browse-button";
import { notFound } from "next/navigation";
import { cache } from "react";
import { article, archive } from "@/lib/db";
import { videos } from "@/lib/content";
import { storyClip, videoList, type Clip } from "@/lib/videos";
import { embedUrl } from "@/lib/video.mjs";
import { Player, VideoGrid } from "@/components/video";

type Props = { params: Promise<{ id: string }> };
const getClip = cache(async (id: string): Promise<Clip | undefined> => {
  if (id.startsWith("yt-")) return channelClip(id);
  const featured = videos.find((clip) => clip.id === id);
  if (featured) return featured;
  const story = await article(id);
  return story && storyClip(story);
});
export async function generateMetadata({ params }: Props) {
  const clip = await getClip((await params).id);
  return { title: clip?.title, description: clip?.credit };
}
export default async function WatchPage({ params }: Props) {
  const clip = await getClip((await params).id);
  if (!clip) notFound();
  const more = videoList(await archive(), await channelClips())
    .filter((c) => embedUrl(c.url) !== embedUrl(clip.url))
    .slice(0, 2);
  return (
    <main className="block">
      <article className={clip.youtubeId ? "watch channel-watch" : "watch"}>
        <BrowseButton href="/videos" back>
          সব ভিডিও
        </BrowseButton>
        <h1>{clip.title}</h1>
        <p>{clip.credit}</p>
        <ViewCount target={"videos/" + clip.id} />
        <Player url={clip.url} title={clip.title} />
        {clip.articleId && (
          <BrowseButton href={"/blog/" + clip.articleId}>
            সংশ্লিষ্ট লেখা পড়ুন
          </BrowseButton>
        )}
      </article>
      <section>
        <div className="section-head">
          <h2>আরও ভিডিও</h2>
        </div>
        <VideoGrid clips={more} />
      </section>
    </main>
  );
}
