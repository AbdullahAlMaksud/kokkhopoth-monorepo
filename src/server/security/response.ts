export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin)) return false;
  const site = new URL(origin);
  return (
    site.origin === origin &&
    site.host === request.headers.get("host") &&
    (site.protocol === "https:" ||
      (site.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(site.hostname)))
  );
}
export function reply(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export const fail = (error: string, status = 400) => reply({ error }, status);
export function validate(request: Request) {
  if (!sameOrigin(request)) return fail("অনুমতি নেই।", 403);
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 6000
  )
    return fail("অনুরোধ সঠিক নয়।");
}
