import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
process.loadEnvFile(".env.local");
const base = "http://127.0.0.1:" + Number(process.argv[2] || 3127);
let cookie = "";
async function post(route, data) {
  return fetch(base + "/api/" + route, {
    method: "POST",
    redirect: "error",
    headers: { "content-type": "application/json", origin: base, cookie },
    body: JSON.stringify(data),
  });
}
for (const name of ["plan", "render"])
  assert.equal((await post("studio/" + name, {})).status, 403);
const auth = await post("auth/sign-in/email", {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  rememberMe: false,
});
assert.equal(auth.status, 200);
cookie = auth.headers
  .getSetCookie()
  .map((line) => line.split(";")[0])
  .join("; ");
try {
  const script =
    "চাঁদের কলা বদলায় কেন?\nপৃথিবী ঘুরছে নিজের অক্ষে।\nসূর্যের বুকে সৌরঝড়।";
  const draft = await post("studio/plan", {
    tool: "extract",
    idea: "চাঁদের গায়ে আঘাতের চিহ্ন",
  });
  assert.equal(draft.status, 200);
  const result = await draft.json();
  assert(result.script.length > 0);
  assert(result.alternatives.length <= 2);
  assert(
    result.alternatives.every((d) => d.script.length > 0 && d.id !== result.id),
  );
  const plan = await post("studio/plan", { tool: "select", script });
  assert.equal(plan.status, 200);
  const { clips } = await plan.json();
  assert.deepEqual(clips, ["moon", "earth", "sun"]);
  assert.equal(
    (
      await post("studio/render", {
        script,
        clips: ["invalid"],
        theme: "orbit",
        format: "৯:১৬",
      })
    ).status,
    400,
  );
  await mkdir(".local", { recursive: true });
  for (const [theme, format] of [
    ["orbit", "৯:১৬"],
    ["dawn", "১৬:৯"],
    ["pulse", "৯:১৬"],
  ]) {
    const result = await post("studio/render", {
      script,
      clips,
      theme,
      format,
    });
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("content-type"), "video/mp4");
    const file = Buffer.from(await result.arrayBuffer());
    assert.equal(file.toString("ascii", 4, 8), "ftyp");
    const path = ".local/test-" + theme + ".mp4";
    await writeFile(path, file);
    execFileSync("node_modules/@ffmpeg-installer/linux-x64/ffmpeg", [
      "-loglevel",
      "error",
      "-xerror",
      "-i",
      path,
      "-f",
      "null",
      "-",
    ]);
    console.log(theme, format, file.length, "bytes, decoded");
  }
} finally {
  assert.equal((await post("auth/sign-out", {})).status, 200);
}
