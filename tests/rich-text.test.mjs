import { test } from "node:test";
import assert from "node:assert/strict";
import { articleBody, fromText, webLink } from "../src/lib/rich-text.ts";
import { canVisit, defaultPage } from "../src/lib/roles.ts";
test("legacy Bengali paragraphs and pasted AI text remain editable and literal", () => {
  const doc = fromText(" প্রথম কথা\n\nদ্বিতীয় লাইন\n<b>টেক্সট</b>");
  assert.deepEqual(articleBody(doc).paragraphs, [
    "প্রথম কথা",
    "দ্বিতীয় লাইন",
    "<b>টেক্সট</b>",
  ]);
  assert.equal(articleBody(fromText("   ")), undefined);
});
test("rich text persists supported structure with safe attributes and searchable text", () => {
  const text = {
    type: "text",
    text: "কক্ষপথ",
    marks: [
      { type: "bold" },
      { type: "link", attrs: { href: "https://example.org/", onclick: "x" } },
    ],
  };
  const doc = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [text] },
      {
        type: "bulletList",
        content: [{ type: "listItem", content: fromText("ভিডিও").content }],
      },
    ],
  };
  const result = articleBody(doc);
  assert.deepEqual(result.paragraphs, ["কক্ষপথ", "ভিডিও"]);
  assert(!JSON.stringify(result).includes("onclick"));
  assert.deepEqual(articleBody(result.richText), result);
  text.marks[1].attrs.href = "javascript:alert(1)";
  assert.equal(articleBody(doc), undefined);
});
test("unsafe protocols, malformed nodes and oversized drafts are rejected", () => {
  for (const url of [
    "file:///etc",
    "data:text/html,abc",
    "https://user:pass@example.org",
    "//bad",
  ])
    assert(!webLink(url));
  assert(!articleBody(fromText("ক".repeat(60001))));
  assert(!articleBody({ type: "doc", content: [{ type: "script" }] }));
  let node = fromText("test").content[0];
  for (let i = 0; i < 18; i++) node = { type: "blockquote", content: [node] };
  assert(!articleBody({ type: "doc", content: [node] }));
});
test("dashboard roles keep management owner-only and viewers read-only", () => {
  assert(canVisit("owner", "/admin/team"));
  assert(!canVisit("editor", "/admin/team"));
  assert(canVisit("editor", "/admin/posts"));
  assert(!canVisit("viewer", "/admin/studio"));
  assert(!canVisit("viewer", "/admin/posts"));
  assert(canVisit("viewer", "/admin/account"));
  assert.equal(defaultPage("viewer"), "/admin/views");
});
