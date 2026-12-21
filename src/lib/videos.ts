import { videos, type Story } from "./content";
import { embedUrl } from "./video.mjs";

export type Clip = (typeof videos)[number] & {
  articleId?: string;
  youtubeId?: string;
};

export function storyClip(story: Story): Clip | undefined {
  if (!story.video) return;
  return {
    id: story.id,
    title: story.title,
    image: story.image,
    url: story.video,
    credit: story.source,
    articleId: story.id,
  };
}
export function videoList(items: Story[], channel: Clip[] = []) {
  const unique = new Map<string, Clip>();
  for (const clip of [...channel, ...items.map(storyClip), ...videos]) {
    if (!clip) continue;
    const key = embedUrl(clip.url);
    if (!unique.has(key)) unique.set(key, clip);
  }
  return Array.from(unique.values());
}
