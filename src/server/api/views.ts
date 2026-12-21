import { sameOrigin } from "@/server/security/response";
import { z } from "zod";
import { hasStorage } from "@/lib/db";
import { countView } from "@/lib/views";
const input = z.object({
  target: z
    .string()
    .regex(/^(home|(blog|videos|products)\/[a-zA-Z0-9_-]{1,64})$/),
  visitor: z.uuid(),
});
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (!hasStorage) return new Response(null, { status: 204 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 512
  )
    return new Response(null, { status: 400 });
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  const { target, visitor } = body.data;
  const total = await countView(target, visitor);
  if (total === null) return new Response(null, { status: 404 });
  return Response.json({ total }, { headers: { "Cache-Control": "no-store" } });
}
