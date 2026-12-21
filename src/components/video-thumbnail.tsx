"use client";
import type { Clip } from "@/lib/videos";
const files = {
  compact: "frame0.jpg",
  portrait: "oardefault.jpg",
  landscape: "hqdefault.jpg",
};
export function VideoThumbnail({
  clip,
  variant = "landscape",
}: {
  clip: Pick<Clip, "youtubeId" | "image">;
  variant?: keyof typeof files;
}) {
  const base = clip.youtubeId
    ? "https://i.ytimg.com/vi/" + clip.youtubeId + "/"
    : "";
  const fallback = "/images/" + clip.image + ".webp";
  return (
    <img
      alt=""
      draggable={false}
      loading={variant === "compact" ? "eager" : "lazy"}
      src={base ? base + files[variant] : fallback}
      onError={(e) => {
        const img = e.currentTarget;
        if (!base || !img.src.startsWith(base)) return;
        img.src =
          img.src === base + files.landscape
            ? fallback
            : base + files.landscape;
      }}
    />
  );
}
