// Return only to known pages on this site, even if the login form was modified.
export function destination(value: unknown) {
  if (
    typeof value === "string" &&
    /^\/admin\/(?:account|team|inbox|views|videos|studio|products(?:\/new|\/[a-f0-9-]{36}\/edit)?|posts(?:\/new(?:\?source=[^\s#]*)?|\/[a-z0-9-]{1,64}\/edit)?)$/.test(
      value,
    )
  )
    return value;
  return "/admin/posts";
}
