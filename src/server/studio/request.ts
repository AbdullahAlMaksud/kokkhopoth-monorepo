import { sameOrigin } from "@/server/security/response";
import { authorized } from "@/lib/auth";
import { z } from "zod";
export const script = z.string().trim().min(1).max(1200);
export const choice = z.enum(["moon", "earth", "sun"]);
export const theme = z.enum(["orbit", "dawn", "pulse"]);
export const format = z.enum(["৯:১৬", "১৬:৯"]);

export async function readStudio<T>(request: Request, schema: z.ZodType<T>) {
  if (!sameOrigin(request) || !(await authorized()))
    return new Response(null, { status: 403 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 10000
  )
    return new Response(null, { status: 400 });
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  return body.data;
}
