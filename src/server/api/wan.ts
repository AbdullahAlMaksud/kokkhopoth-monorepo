import { z } from "zod";
import { randomInt } from "node:crypto";
import { readStudio, script, format } from "../studio/request";
import { outputFile, workflow } from "@/lib/studio/wan.mjs";

const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    prompt: script,
    format,
    look: z.enum(["cinema", "ink", "clay", "retro"]),
  }),
  z.object({ action: z.literal("poll"), id: z.uuid() }),
]);
async function local(path: string, body?: object) {
  const response = await fetch("http://127.0.0.1:8188/" + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error("Local model unavailable");
  return response;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL)
    return new Response(null, { status: 404 });
  const data = await readStudio(request, input);
  if (data instanceof Response) return data;
  try {
    if (data.action === "start") {
      const prompt = workflow(
        data.prompt,
        data.look,
        data.format === "৯:১৬",
        randomInt(0, 2 ** 31),
      );
      const job = await (await local("prompt", { prompt })).json();
      return Response.json({ id: z.uuid().parse(job.prompt_id) });
    }
    const history = await (await local("history/" + data.id)).json();
    const file = outputFile(history[data.id]);
    if (!file) return Response.json({ pending: true }, { status: 202 });
    const video = await local("view?" + file);
    return new Response(video.body, {
      headers: {
        "content-type": "video/mp4",
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
