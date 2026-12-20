import test from "node:test";
import assert from "node:assert/strict";
import {
  frameAt,
  graphemes,
  storyboard,
  wrap,
} from "../src/lib/studio/storyboard.mjs";

test("blank input has no scenes and punctuation and line breaks make cuts", () => {
  assert.deepEqual(storyboard(" \n  "), []);
  assert.deepEqual(
    storyboard("চাঁদ কেন জ্বলে? সূর্যের আলো।\n \n3.14 seconds.   End!").map(
      (s) => s.text,
    ),
    ["চাঁদ কেন জ্বলে?", "সূর্যের আলো।", "3.14 seconds.", "End!"],
  );
});

test("a long line wraps without dropping words or splitting Bengali graphemes", () => {
  const word = "কি".repeat(140);
  const scenes = storyboard(word);
  assert.deepEqual(
    scenes.map((s) => s.seconds),
    [8, 8, 4],
  );
  assert.equal(scenes.map((s) => s.text).join(""), word);
  assert.deepEqual(
    wrap("এক দুই তিন", (line) => graphemes(line).length <= 5),
    ["এক দুই", "তিন"],
  );
});

test("preview and export switch scenes on the same boundary and clamp at the end", () => {
  const scenes = storyboard("প্রথম\nশেষ");
  assert.equal(frameAt(scenes, 3.99).index, 0);
  assert.deepEqual(frameAt(scenes, 4), { index: 1, text: "শেষ", progress: 0 });
  assert.equal(frameAt(scenes, 9).progress, 1);
  assert.throws(() => frameAt([], 0));
});
