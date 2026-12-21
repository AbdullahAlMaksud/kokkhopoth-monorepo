import Link from "next/link";
import { Play } from "lucide-react";
import { embedUrl } from "@/lib/video.mjs";
import type { Clip } from "@/lib/videos";

export function VideoCard({ clip }: { clip: Clip }) {
  return (
    <Link
      className="clip"
      href={"/videos/" + clip.id}
      aria-label={clip.title}
      draggable={false}
    >
      <img
        src={
          clip.youtubeId
            ? "https://i.ytimg.com/vi/" + clip.youtubeId + "/hqdefault.jpg"
            : "/images/" + clip.image + ".webp"
        }
        alt=""
        loading="lazy"
        draggable={false}
      />
      <span className="play">
        <Play size={21} fill="currentColor" />
      </span>
      <span className="caption">
        {clip.title}
        <small>{clip.credit}</small>
      </span>
    </Link>
  );
}
export function VideoGrid({ clips }: { clips: Clip[] }) {
  return (
    <div className="video-grid">
      {clips.map((clip) => (
        <VideoCard key={clip.id} clip={clip} />
      ))}
    </div>
  );
}
export function Player({ url, title }: { url: string; title: string }) {
  return (
    <>
      <iframe
        className="player"
        title={title}
        src={embedUrl(url)}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <a target="_blank" rel="noopener" className="citation" href={url}>
        মূল ভিডিও দেখুন
      </a>
    </>
  );
}
