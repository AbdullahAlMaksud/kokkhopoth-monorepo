import { z } from "zod";
import { hasStorage } from "@/lib/db";
import { countView, publicTarget } from "@/lib/views";
const input = z.object({
  target: z
    .string()
    .regex(/^(home|(blog|videos|products)\/[a-zA-Z0-9_-]{1,64})$/),
  visitor: z.uuid(),
});
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    (origin !== new URL(request.url).origin &&
      origin !== process.env.BETTER_AUTH_URL)
  )
    return new Response(null, { status: 403 });
  if (!hasStorage) return new Response(null, { status: 503 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 512
  )
    return new Response(null, { status: 400 });
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  const { target, visitor } = body.data;
  if (!(await publicTarget(target))) return new Response(null, { status: 404 });
  return Response.json(
    { total: await countView(target, visitor) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
