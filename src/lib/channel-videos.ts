import "server-only";
import {
  configured as hasStorage,
  unwrap,
  publicClient,
} from "./supabase/client";
import { reader } from "./supabase/server";
import { uploads } from "./channel.mjs";
import type { Clip } from "./videos";

export type Upload = { youtube_id: string; title: string; published: boolean };
export async function listUploads(includeDrafts = false): Promise<Upload[]> {
  if (!hasStorage)
    return Promise.resolve(
      uploads.map(([youtube_id, title]) => ({
        youtube_id,
        title,
        published: true,
      })),
    );
  const db = await reader(includeDrafts);
  let req = db
    .from("channel_videos")
    .select("youtube_id,title,published")
    .order("updated", { ascending: false })
    .order("youtube_id");
  if (!includeDrafts) req = req.eq("published", true);
  return unwrap(await req) ?? [];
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
    ? unwrap(
        await publicClient()
          .from("channel_videos")
          .select("youtube_id,title,published")
          .eq("youtube_id", key)
          .eq("published", true)
          .maybeSingle(),
      )
    : (await listUploads()).find((v) => v.youtube_id === key);
  if (row) return asClip(row);
}
