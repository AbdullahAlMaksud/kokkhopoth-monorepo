import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + Number(process.argv[2] || 3127);
const admin = base + "/admin";
async function checkPage(path, marker, session) {
  const response = await fetch(base + path, {
    headers: session ? { cookie: session } : {},
  });
  assert.equal(response.status, 200, path);
  const body = await response.text();
  assert(body.includes(marker), path + " missing " + marker);
  return body;
}
const home = await checkPage("/", 'href="/videos"');
assert(home.includes('href="/blog"'));
assert(
  home.includes('href="/video-service"') && home.includes("ফেসবুকে অর্ডার করুন"),
);
assert(!/href="\/?#(today|videos|blog|studio)"/.test(home));
const menu = home.match(/<nav[^>]+id="cover-menu"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
for (const route of ["/", "/videos", "/blog", "/video-service", "/saved"])
  assert(menu?.includes('href="' + route + '"'), route);
assert(/data-slot="button"[^>]*>সব লেখা দেখুন<svg/.test(home));
await checkPage("/video-service", "ফেসবুকে অর্ডার করুন");
await checkPage("/videos", 'href="/videos/moon"');
await checkPage("/videos/moon", "youtube-nocookie.com/embed/nr5Pj6GQL2o");
await checkPage("/blog", 'href="/blog/seafloor"');
await checkPage("/blog/seafloor", "মূল সূত্র");
const filtered = await checkPage(
  "/blog?category=পৃথিবী",
  'href="/blog/seafloor"',
);
assert(!filtered.includes('href="/blog/moon"'));
const demo = await checkPage("/studio-demo", "ভিডিও তৈরি করুন");
for (const label of [
  "৩ডি দৃশ্য",
  "ব্লুপ্রিন্ট",
  "ক্যামেরার চলন",
  "ফোকাস",
  "শব্দে জোর দিন",
]) {
  assert(demo.includes(label), label);
}
assert(!demo.includes("E5 দিয়ে সাজান"));
await checkPage("/saved", "সংরক্ষিত লেখা");
await checkPage("/search?q=সমুদ্রতলের", 'href="/blog/seafloor"');
await checkPage("/search?q=missing-987xyz", "কোনো লেখা পাওয়া যায়নি");
for (const path of [
  "/videos/missing-987xyz",
  "/blog/missing-987xyz",
  "/blog?page=-1",
]) {
  assert.equal((await fetch(base + path)).status, 404, path);
}
console.log("Reader routes, filters, search, video player and 404s passed");
const html = await (await fetch(admin)).text();
assert(html.includes("সম্পাদকের প্রবেশ"));
assert(html.includes('name="email"'));
async function authRequest(path, data, session) {
  return fetch(base + "/api/auth/" + path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: base,
      ...(session ? { cookie: session } : {}),
    },
    body: JSON.stringify(data),
    redirect: "manual",
  });
}
assert.equal((await authRequest("sign-up/email", {})).status, 404);

for (const path of [
  "/admin/team",
  "/admin/account",
  "/admin/posts",
  "/admin/studio",
  "/admin/views",
  "/admin/videos",
]) {
  const r = await fetch(base + path, { redirect: "manual" });
  assert.equal(r.status, 307);
  assert.equal(
    r.headers.get("location"),
    "/admin?next=" + encodeURIComponent(path),
  );
}
await checkPage("/admin/forgot-password", "রিসেট লিংক পাঠান");
const post = (path, origin) =>
  fetch(base + path, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: "{}",
  });
assert.equal((await post("/api/admin/security", base)).status, 401);
assert.equal(
  (await post("/api/admin/security", "https://example.org")).status,
  403,
);
assert.equal((await post("/api/studio/plan", base)).status, 403);
assert.equal((await post("/api/auth/reset-password", base)).status, 400);
assert.equal((await post("/api/auth/sign-in/email", base)).status, 400);
console.log(
  "Anonymous redirects, account, role and studio restrictions passed",
);
