import { z } from "zod";
import { storyboard } from "@/lib/studio/storyboard.mjs";
import { readStudio, script } from "../studio/request";
import { extractDraft, selectFootage, planMotion } from "../studio/semantic";

const schema = z.discriminatedUnion("tool", [
  z.object({
    tool: z.literal("extract"),
    idea: z.string().trim().min(1).max(500),
  }),
  z.object({ tool: z.literal("select"), script }),
  z.object({ tool: z.literal("motion"), script }),
]);
export async function POST(request: Request) {
  const data = await readStudio(request, schema);
  if (data instanceof Response) return data;
  try {
    if (data.tool === "extract") {
      const draft = await extractDraft(data.idea);
      return draft ? Response.json(draft) : new Response(null, { status: 404 });
    }
    if (storyboard(data.script).length > 15)
      return new Response(null, { status: 400 });
    if (data.tool === "motion")
      return Response.json({ shots: await planMotion(data.script) });
    return Response.json({ clips: await selectFootage(data.script) });
  } catch (error) {
    console.error(
      "Studio model unavailable",
      error instanceof Error ? error.message.slice(0, 120) : "unknown",
    );
    return new Response(null, { status: 503 });
  }
}
