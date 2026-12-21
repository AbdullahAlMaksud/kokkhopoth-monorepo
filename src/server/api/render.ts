import { z } from "zod";
import { storyboard } from "@/lib/studio/storyboard.mjs";
import { readStudio, script, choice, theme, format } from "../studio/request";
import { encode } from "../studio/encode";
import { Readable } from "node:stream";

const schema = z.object({
  script,
  theme,
  format,
  clips: z.array(choice).min(1).max(15),
});
export async function POST(request: Request) {
  const data = await readStudio(request, schema);
  if (data instanceof Response) return data;
  const scenes = storyboard(data.script);
  if (scenes.length !== data.clips.length)
    return new Response(null, { status: 400 });
  try {
    const file = await encode(
      scenes.map((s, i) => ({ ...s, clip: data.clips[i] })),
      data.format,
      data.theme,
      request.signal,
    );
    const stream = Readable.toWeb(Readable.from([file])) as ReadableStream;
    return new Response(stream, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="kokkhopoth.mp4"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error(
      "Video encoder failed",
      (error as NodeJS.ErrnoException).code,
      (error as { stderr?: string }).stderr?.slice(-300),
    );
    return new Response(null, { status: 500 });
  }
}
