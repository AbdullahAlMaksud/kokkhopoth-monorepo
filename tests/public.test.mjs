import test from "node:test";
import assert from "node:assert/strict";
import { dailyId, dhakaDate } from "../src/lib/daily.mjs";
import { parseFeed } from "../src/lib/feeds.mjs";
import { embedUrl } from "../src/lib/video.mjs";

test("Dhaka midnight selects the next editorial day", () => {
  assert.equal(dhakaDate(new Date("2026-12-19T17:59:59Z")), "2026-12-19");
  assert.equal(dhakaDate(new Date("2026-12-19T18:00:00Z")), "2026-12-20");
});
test("daily pins override rotation but cannot expose drafts", () => {
  const ids = ["a", "b"],
    day = "2026-12-20";
  assert.equal(dailyId(ids, {}, day), "a");
  assert.equal(dailyId(ids, {}, "2026-12-21"), "b");
  assert.equal(dailyId(ids, { [day]: "b" }, day), "b");
  assert.equal(dailyId(ids, { [day]: "draft" }, day), "a");
});
test("only relevant, distinct HTTPS links are saved from RSS", () => {
  const row = (title, url) =>
    "<item><title>" + title + "</title><link>" + url + "</link></item>";
  const xml =
    "<rss><channel>" +
    row("Moon landing", "https://example.org/one?utm_source=test") +
    row("Moon landing", "https://example.org/one#start") +
    row("Sports update", "https://example.org/two") +
    row("AI story", "javascript:alert(1)") +
    "</channel></rss>";
  assert.deepEqual(parseFeed(xml, "test"), [
    { title: "Moon landing", url: "https://example.org/one", source: "test" },
  ]);
  assert.throws(() => parseFeed("<!DOCTYPE xml>", "test"));
});
test("video embeds only use known hosts and identifiers", () => {
  assert.match(
    embedUrl("https://www.youtube.com/watch?v=chhcwk4-esM"),
    /youtube-nocookie.com\/embed\/chhcwk4-esM/,
  );
  assert.match(
    embedUrl("https://www.facebook.com/page/videos/1234/"),
    /facebook.com\/plugins\/video/,
  );
  assert.throws(() =>
    embedUrl("https://youtube.com.example.org/watch?v=chhcwk4-esM"),
  );
  assert.throws(() => embedUrl("http://youtu.be/chhcwk4-esM"));
});

test("channel shorts use the same embed as watch links", () => {
  assert.equal(
    embedUrl("https://www.youtube.com/shorts/I27C1LOvl_8?feature=share"),
    embedUrl("https://youtu.be/I27C1LOvl_8"),
  );
  assert.throws(() => embedUrl("https://www.youtube.com/shorts/invalid"));
  assert.equal(dailyId([], {}, "2026-12-21"), undefined);
});
