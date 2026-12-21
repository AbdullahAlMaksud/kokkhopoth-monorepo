import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
const revision = "761b726dd34fb83930e26aab4e9ac3899aa1fa78";
const manifest = {
  "config.json":
    "cb99455288675345e1a4f411438d5d0adbba5fbd3a67ea4fb03c015433b996c1",
  "tokenizer_config.json":
    "a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b",
  "tokenizer.json":
    "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
  "onnx/model_quantized.onnx":
    "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
};
for (const [name, hash] of Object.entries(manifest)) {
  const path = join(".models", "e5", name);
  const verified = (bytes) =>
    createHash("sha256").update(bytes).digest("hex") === hash;
  const cached = await readFile(path).catch(() => null);
  if (cached && verified(cached)) continue;
  await mkdir(dirname(path), { recursive: true });
  const url =
    "https://huggingface.co/Xenova/multilingual-e5-small/resolve/" +
    revision +
    "/" +
    name;
  const response = await fetch(url, { signal: AbortSignal.timeout(240000) });
  if (!response.ok)
    throw new Error("Model download failed: " + name + " " + response.status);
  const file = Buffer.from(await response.arrayBuffer());
  if (!verified(file))
    throw new Error("Model file does not match pinned release: " + name);
  await writeFile(path, file);
}
console.log("Verified local multilingual E5 model");
