// Return only to known pages on this site, even if the login form was modified.
export function destination(value: unknown) {
  if (
    typeof value === "string" &&
    /^\/admin\/(?:inbox|views|studio|products(?:\/new|\/[a-f0-9-]{36}\/edit)?|posts(?:\/new(?:\?source=[^\s#]*)?|\/[a-f0-9-]{36}\/edit)?)$/.test(
      value,
    )
  )
    return value;
  return "/admin/posts";
}
