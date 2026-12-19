import { XMLParser } from "fast-xml-parser";
export const feeds = [
  ["NASA", "https://www.nasa.gov/feed/"],
  ["ESA", "https://www.esa.int/rss/science.rss"],
  ["MIT News", "https://news.mit.edu/rss/topic/artificial-intelligence2"],
];
const relevant =
  /space|earth|moon|sun|satellite|star|asteroid|rocket|planet|robot|science|galaxy|tech|climate|cosmi|comput|model|\bai\b|machine learning|intelligence|llm|chip|sensor|nasa|artemis|orbit|telescope/i;
/** @param {string} xml @param {string} source */
export function parseFeed(xml, source) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error("Unsupported feed");
  const channel = new XMLParser({
    processEntities: false,
    parseTagValue: false,
  }).parse(xml)?.rss?.channel;
  if (!channel) throw Error("Invalid RSS feed");
  const result = new Map();
  for (const row of [channel.item ?? []].flat().slice(0, 50)) {
    if (
      typeof row.link !== "string" ||
      typeof row.title !== "string" ||
      !URL.canParse(row.link)
    )
      continue;
    const link = new URL(row.link);
    if (
      link.protocol !== "https:" ||
      link.username ||
      link.password ||
      !relevant.test(row.title)
    )
      continue;
    link.hash = "";
    for (const key of [...link.searchParams.keys()])
      if (/^utm_|^(fbclid|gclid)$/i.test(key)) link.searchParams.delete(key);
    result.set(link.href, {
      url: link.href,
      source,
      title: row.title.replaceAll("&amp;", "&").slice(0, 300),
    });
  }
  return [...result.values()].slice(0, 12);
}
export async function collect() {
  return Promise.allSettled(
    feeds.map(async ([source, url]) => {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
        redirect: "error",
      });
      if (!res.ok || !res.body) throw Error(source);
      const reader = res.body.getReader(),
        decoder = new TextDecoder();
      let size = 0,
        xml = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 2_000_000) throw Error("Feed too large");
          xml += decoder.decode(value, { stream: true });
        }
        return parseFeed(xml + decoder.decode(), source);
      } finally {
        await reader.cancel();
      }
    }),
  );
}
