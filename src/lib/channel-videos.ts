import "server-only";
import { hasStorage, query } from "./db";
import { uploads } from "./channel.mjs";
import type { Clip } from "./videos";

type Upload = { youtube_id: string; title: string; published: boolean };
export function listUploads(includeDrafts = false) {
  if (!hasStorage)
    return Promise.resolve(
      uploads.map(([youtube_id, title]) => ({
        youtube_id,
        title,
        published: true,
      })),
    );
  return query<Upload>(
    "SELECT youtube_id,title,published FROM channel_videos " +
      (includeDrafts ? "" : "WHERE published ") +
      "ORDER BY updated DESC, youtube_id",
  );
}
function asClip(row: Upload): Clip {
  return {
    id: "yt-" + row.youtube_id,
    image: "orbit",
    title: row.title,
    credit: "কক্ষপথ",
    url: "https://youtu.be/" + row.youtube_id,
    youtubeId: row.youtube_id,
  };
}
export async function channelClips() {
  return (await listUploads()).map(asClip);
}
export async function channelClip(id: string) {
  if (!/^yt-[\w-]{11}$/.test(id)) return;
  const key = id.slice(3);
  const row = hasStorage
    ? (
        await query<Upload>(
          "SELECT youtube_id,title,published FROM channel_videos WHERE youtube_id=$1 AND published",
          [key],
        )
      )[0]
    : (await listUploads()).find((v) => v.youtube_id === key);
  if (row) return asClip(row);
}
