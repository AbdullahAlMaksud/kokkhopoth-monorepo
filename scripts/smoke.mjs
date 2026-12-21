import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { database, isLoopback } from "../src/lib/postgres.mjs";
try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!isLoopback(new URL(process.env.DATABASE_URL || "").hostname))
  throw new Error("Smoke tests require local PostgreSQL");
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
assert(home.includes('href="#studio"') && home.includes("ফেসবুকে অর্ডার করুন"));
await checkPage("/videos", 'href="/videos/moon"');
await checkPage("/videos/moon", "youtube-nocookie.com/embed/nr5Pj6GQL2o");
await checkPage("/blog", 'href="/blog/seafloor"');
await checkPage("/blog/seafloor", "মূল সূত্র");
const filtered = await checkPage(
  "/blog?category=পৃথিবী",
  'href="/blog/seafloor"',
);
assert(!filtered.includes('href="/blog/moon"'));
await checkPage("/studio-demo", "ভিডিও তৈরি করুন");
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
const r = await authRequest("sign-in/email", {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  rememberMe: false,
});
if (!r.ok)
  throw new Error(
    "Better Auth sign-in failed: " +
      r.status +
      " " +
      (await r.json().catch(() => ({}))).code,
  );
const cookie = r.headers
  .getSetCookie()
  .map((c) => c.split(";")[0])
  .join("; ");
assert(cookie.includes("session_token"));
const landing = await fetch(admin + "?next=/admin/inbox", {
  headers: { cookie },
  redirect: "manual",
});
assert.equal(landing.headers.get("location"), "/admin/inbox");
const unsafe = await fetch(admin + "?next=https://example.org", {
  headers: { cookie },
  redirect: "manual",
});
assert.equal(unsafe.headers.get("location"), "/admin/posts");
for (const [path, marker] of [
  ["/admin/posts", "লেখা ও পিন"],
  ["/admin/inbox", "খবর সংগ্রহ করুন"],
  ["/admin/posts/new", "বাংলা লেখা"],
  ["/admin/studio", "ভিডিও স্টুডিও"],
  ["/admin/videos", "চ্যানেলের ভিডিও"],
  ["/admin/products", "নতুন পণ্য"],
  ["/admin/products/new", "পণ্যের নাম"],
  ["/admin/views", "প্রকাশিত পেজের মোট ভিউ"],
]) {
  const anon = await fetch(base + path, { redirect: "manual" });
  assert.equal(anon.status, 307, path);
  assert.equal(
    anon.headers.get("location"),
    "/admin?next=" + encodeURIComponent(path),
  );
  await checkPage(path, marker, cookie);
}
console.log("Anonymous redirects and authenticated editor routes passed");
const dash = await fetch(admin, { headers: { cookie } });
assert.equal(dash.status, 200);
assert((await dash.text()).includes("সম্পাদনা ডেস্ক"));
assert.equal((await fetch(base + "/api/cron")).status, 404);
assert((await (await fetch(admin)).text()).includes("সম্পাদকের প্রবেশ"));
console.log(
  "Local editor login, session isolation, and removed cron endpoint passed",
);
{
  const db = database();
  const id = crypto.randomUUID();
  const productName = "test-" + id;
  const shortId = id.replaceAll("-", "").slice(0, 11);
  const shortPath = "/videos/yt-" + shortId;
  async function saveShort(state) {
    const page = await checkPage("/admin/videos", "চ্যানেলের ভিডিও", cookie);
    const form = [...page.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)]
      .map((m) => m[1])
      .find((s) => s.includes('name="url"'));
    assert(form);
    const fields = new FormData();
    for (const [_, name] of form.matchAll(/<input[^>]*name="(\$ACTION[^"]+)"/g))
      fields.set(name, "");
    fields.set("url", "https://www.youtube.com/shorts/" + shortId);
    fields.set("title", "short-" + id);
    fields.set("state", state);
    const result = await fetch(admin + "/videos", {
      method: "POST",
      redirect: "manual",
      headers: { cookie, origin: base },
      body: fields,
    });
    assert.equal(result.headers.get("location"), "/admin/videos?updated=1");
  }
  const visitor = crypto.randomUUID();
  const visitor2 = crypto.randomUUID();
  const targets = [];
  const view = (target, key = visitor, origin = base) =>
    fetch(base + "/api/views", {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ target, visitor: key }),
    });
  async function submitProduct(productId, state) {
    const path = productId
      ? "/admin/products/" + productId + "/edit"
      : "/admin/products/new";
    const page = await checkPage(path, "পণ্যের নাম", cookie);
    const productForm = [...page.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)]
      .map((m) => m[1])
      .find((s) => s.includes('name="price"'));
    assert(productForm);
    const fields = new FormData();
    for (const [_, name, value] of productForm.matchAll(
      /<input[^>]*name="(\$ACTION[^"]+)"(?: value="([^"]*)")?[^>]*>/g,
    )) {
      fields.append(
        name,
        (value || "").replaceAll("&quot;", '"').replaceAll("&amp;", "&"),
      );
    }
    assert([...fields.keys()].length > 0, "Product form action metadata");
    for (const [name, value] of Object.entries({
      id: productId,
      name: productName,
      type: "ই-বুক",
      price: "215.50",
      description: "পরীক্ষামূলক বই",
      cover: "/images/astronomy.webp",
      custom: "",
      state,
    }))
      fields.set(name, value);
    const res = await fetch(base + path, {
      method: "POST",
      headers: { cookie, origin: base },
      body: fields,
      redirect: "manual",
    });
    assert.equal(res.status, 303, "Product action");
    assert.equal(res.headers.get("location"), "/admin/products");
  }
  try {
    await saveShort("draft");
    assert.equal((await fetch(base + shortPath)).status, 404);
    await saveShort("publish");
    await checkPage("/", "short-" + id);
    await checkPage(shortPath, "youtube-nocookie.com/embed/" + shortId);
    await saveShort("draft");
    assert.equal((await fetch(base + shortPath)).status, 404);
    assert(!(await (await fetch(base)).text()).includes("short-" + id));
    console.log("Channel draft, publication, embed and withdrawal passed");
    await submitProduct("", "draft");
    const [p] = (
      await db.query("SELECT * FROM products WHERE name=$1", [productName])
    ).rows;
    assert.equal(p.price, 21550);
    assert.equal(p.published, 0);
    const target = "products/" + p.id;
    targets.push(target, "blog/" + id, "videos/" + id);
    assert.equal((await fetch(base + "/" + target)).status, 404);
    assert.equal((await view(target)).status, 404);
    await submitProduct(p.id, "published");
    await checkPage("/" + target, productName);
    await checkPage("/products", productName);
    await checkPage("/", productName);
    assert.equal(
      (await view(target, visitor, "https://example.org")).status,
      403,
    );
    for (const [key, expected] of [
      [visitor, 1],
      [visitor, 1],
      [visitor2, 2],
    ]) {
      const res = await view(target, key);
      assert.equal(res.status, 200);
      assert.equal((await res.json()).total, expected);
    }
    await checkPage("/admin/views", productName, cookie);
    await submitProduct(p.id, "draft");
    assert.equal((await fetch(base + "/" + target)).status, 404);
    assert(
      !(await (await fetch(base + "/products")).text()).includes(productName),
    );
    console.log(
      "Product form creation, publication, home display, repeat views and unpublishing passed",
    );
    await db.query(
      "INSERT INTO articles (id,payload,published,updated) VALUES ($1,$2,$3,$4)",
      [
        id,
        JSON.stringify({
          id,
          title: "private-" + id,
          paragraphs: ["private"],
          category: "বিজ্ঞান",
          image: "moon",
          video: "https://youtu.be/nr5Pj6GQL2o",
          url: "",
          source: "",
        }),
        0,
        new Date().toISOString(),
      ],
    );
    assert.equal((await fetch(base + "/blog/" + id)).status, 404);
    assert.equal((await fetch(base + "/videos/" + id)).status, 404);
    assert.equal((await view("blog/" + id)).status, 404);
    const edit = "/admin/posts/" + id + "/edit";
    assert.equal(
      (await fetch(base + edit, { redirect: "manual" })).status,
      307,
    );
    await checkPage(edit, "private-" + id, cookie);
    await checkPage("/search?q=private-" + id, "কোনো লেখা পাওয়া যায়নি");
    await db.query("UPDATE articles SET published=1 WHERE id=$1", [id]);
    await checkPage("/videos/" + id, 'href="/blog/' + id + '"');
    await checkPage("/blog/" + id, "private-" + id);
    for (const type of ["blog", "videos"])
      assert.equal((await (await view(type + "/" + id)).json()).total, 1);
    await checkPage("/search?q=private-" + id, 'href="/blog/' + id + '"');
    console.log(
      "Draft isolation, edit deep link and published article/video passed",
    );
  } finally {
    await db.query(
      "DELETE FROM channel_videos WHERE youtube_id=$1 AND title=$2",
      [shortId, "short-" + id],
    );
    await db.query("DELETE FROM articles WHERE id=$1", [id]);
    await db.query("DELETE FROM products WHERE name=$1", [productName]);
    for (const target of targets) {
      await db.query("DELETE FROM page_views WHERE target=$1", [target]);
      for (const key of [visitor, visitor2])
        await db.query("DELETE FROM view_receipts WHERE receipt=$1", [
          createHash("sha256")
            .update(target + ":" + key)
            .digest("hex"),
        ]);
    }
    await db.end();
  }
}

const logout = await authRequest("sign-out", {}, cookie);
assert.equal(logout.status, 200);
assert.equal(
  (await fetch(admin + "/posts", { headers: { cookie }, redirect: "manual" }))
    .status,
  307,
);
console.log("Better Auth logout revoked the session");
