import type { Upload } from "./channel-videos";

export type ChannelVideo = Pick<Upload, "youtube_id" | "title">;
function normalize(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200b-\u200d]/g, "");
}

export function findVideos(
  recent: ChannelVideo[],
  saved: Upload[],
  query: string,
) {
  const words = normalize(query).trim().split(/\s+/);
  const matches = new Map(recent.map((video) => [video.youtube_id, video]));
  const existing = new Map(saved.map((video) => [video.youtube_id, video]));
  for (const video of saved) {
    if (!matches.has(video.youtube_id)) matches.set(video.youtube_id, video);
  }
  return [...matches.values()].flatMap((video) => {
    const local = existing.get(video.youtube_id);
    const text = normalize(
      [video.title, local?.title, video.youtube_id].join(" "),
    );
    return words.every((word) => text.includes(word)) ? [{ video, local }] : [];
  });
}
