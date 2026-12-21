import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import { execFileSync } from "node:child_process";
import { pipeline } from "node:stream/promises";
if (process.platform !== "linux" || process.arch !== "x64")
  throw Error("This installer targets Linux x64");
async function download(url, file, expected) {
  const res = await fetch(url, { signal: AbortSignal.timeout(900000) });
  if (!res.ok || !res.body) throw Error("Download failed: " + res.status);
  await pipeline(res.body, createWriteStream(file, { flags: "wx" }));
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  if (hash.digest("hex") !== expected)
    throw Error("Checksum mismatch: " + file);
}
await mkdir(".local", { recursive: true });
const dir = await mkdtemp(".local/install-");
try {
  await mkdir(dir + "/llama");
  await download(
    "https://github.com/ggml-org/llama.cpp/releases/download/b13550/llama-b13550-bin-ubuntu-x64.tar.gz",
    dir + "/server.tar.gz",
    "b88a1c050a9042481531dbbe1f466814eb867b001f6521d393cc671c919fbb2d",
  );
  execFileSync("tar", [
    "-xzf",
    dir + "/server.tar.gz",
    "-C",
    dir + "/llama",
    "--strip-components=1",
  ]);
  await download(
    "https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/50968a4468ef4233ed78cd7c3de230dd1d61a56b/Qwen3-0.6B-Q4_K_M.gguf",
    dir + "/llama/qwen.gguf",
    "ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a",
  );
  await rename(dir + "/llama", ".local/llama");
  console.log("Local Qwen ready. Start with npm run model:local");
} finally {
  await rm(dir, { recursive: true, force: true });
}
