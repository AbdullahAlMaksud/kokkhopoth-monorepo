import { XMLParser } from "fast-xml-parser";
import { youtubeChannelId } from "./channel.mjs";

export const feedUrl =
  "https://www.youtube.com/feeds/videos.xml?channel_id=" + youtubeChannelId;

/** @param {string} xml
 * @returns {{youtube_id:string,title:string}[]}
 */
export function parseChannelFeed(xml) {
  if (xml.length > 512000 || /<!DOCTYPE|<!ENTITY/i.test(xml))
    throw Error("Unsupported channel feed");
  const { feed } = new XMLParser({ parseTagValue: false }).parse(xml);
  if (!feed || typeof feed !== "object") throw Error("Invalid channel feed");
  const videos = new Map();
  for (const entry of [feed.entry ?? []].flat()) {
    const id = entry?.["yt:videoId"];
    const title = entry?.title;
    if (
      entry?.["yt:channelId"] !== youtubeChannelId ||
      typeof id !== "string" ||
      !/^[\w-]{11}$/.test(id) ||
      typeof title !== "string" ||
      !title.trim()
    )
      continue;
    videos.set(id, { youtube_id: id, title: title.trim().slice(0, 180) });
  }
  if (feed.entry && !videos.size) throw Error("Unexpected channel entries");
  return [...videos.values()];
}
