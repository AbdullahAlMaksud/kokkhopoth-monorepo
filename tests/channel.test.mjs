import test from "node:test";
import assert from "node:assert/strict";
import { youtubeChannelId } from "../src/lib/channel.mjs";
import { parseChannelFeed } from "../src/lib/channel-feed.mjs";
import { findVideos } from "../src/lib/video-search.ts";
import { youtubeId } from "../src/lib/video.mjs";

const id = "Ah44HnN4DRA";
const entry = (key = id, channel = youtubeChannelId) =>
  `<entry><yt:videoId>${key}</yt:videoId><yt:channelId>${channel}</yt:channelId><title>পৃথিবী &amp; Space</title></entry>`;
const recent = [{ youtube_id: id, title: "পৃথিবী & Space" }];
const saved = [
  { youtube_id: id, title: "শীতের গল্প", published: true },
  { youtube_id: "I27C1LOvl_8", title: "আলোর পরীক্ষা", published: false },
];

test("channel feed accepts only distinct videos from the configured channel", () => {
  assert.deepEqual(parseChannelFeed("<feed>" + entry() + "</feed>"), recent);
  const entries = [
    entry(),
    entry(),
    entry("bad"),
    entry("I27C1LOvl_8", "other"),
  ];
  assert.deepEqual(
    parseChannelFeed("<feed>" + entries.join("") + "</feed>"),
    recent,
  );
  for (const xml of [
    "<html>503</html>",
    "<!DOCTYPE xml><feed/>",
    "<feed>" + entry(id, "other") + "</feed>",
  ])
    assert.throws(() => parseChannelFeed(xml));
});

test("channel search matches either title, ID or saved drafts without duplicates", () => {
  assert.equal(findVideos(recent, saved, "").length, 2);
  for (const query of ["SPACE পৃথিবী", "শীতের", "ah44", "শী\u200bতের"])
    assert.deepEqual(findVideos(recent, saved, query), [
      { video: recent[0], local: saved[0] },
    ]);
  assert.equal(findVideos([], saved, "আলোর")[0].local.published, false);
  assert.equal(findVideos(recent, [], "পৃথিবী")[0].local, undefined);
  assert.deepEqual(findVideos(recent, saved, "অজানা"), []);
});

test("mobile, share and Shorts links identify the same upload", () => {
  for (const link of [
    "https://m.youtube.com/watch?v=" + id,
    "https://youtube.com/shorts/" + id + "/",
    "https://youtu.be/" + id + "?si=abcd",
  ])
    assert.equal(youtubeId(link), id);
  for (const link of [
    "",
    "https://youtu.be/bad",
    "https://youtube.com.example.com/watch?v=" + id,
    "https://facebook.com/k/videos/1234/",
  ])
    assert.equal(youtubeId(link), undefined);
});
