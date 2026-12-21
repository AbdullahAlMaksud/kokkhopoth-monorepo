import { spawn } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
const base = ".local/llama/";
const digest = createHash("sha256");
for await (const data of createReadStream(base + "qwen.gguf"))
  digest.update(data);
if (
  digest.digest("hex") !==
  "ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a"
)
  throw Error("Expected the pinned Qwen3-0.6B Q4_K_M weights");
const key = base + "local.key";
await writeFile(key, randomBytes(32).toString("hex"), {
  mode: 0o600,
  flag: "wx",
}).catch((e) => {
  if (e.code !== "EEXIST") throw e;
});
const server = spawn(
  base + "llama-server",
  [
    "-m",
    base + "qwen.gguf",
    "--host",
    "127.0.0.1",
    "--port",
    "18475",
    "--api-key-file",
    key,
    "--alias",
    "qwen-local",
    "--no-ui",
    "--jinja",
    "--reasoning",
    "off",
    "-ngl",
    "0",
    "-t",
    "4",
    "-c",
    "4096",
    "-np",
    "1",
  ],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.kill(signal));
server.on("exit", (code) => {
  process.exitCode = code ?? 0;
});
