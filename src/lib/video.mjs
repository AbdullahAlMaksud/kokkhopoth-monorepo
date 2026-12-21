/** @param {string} input */
export function youtubeId(input) {
  if (!URL.canParse(input)) return;
  const url = new URL(input);
  if (url.protocol !== "https:") return;
  const id =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1).replace(/\/$/, "")
      : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(
            url.hostname,
          )
        ? url.pathname.startsWith("/shorts/")
          ? url.pathname.slice(8).replace(/\/$/, "")
          : url.searchParams.get("v")
        : null;
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

/** @param {string} input */
export function embedUrl(input) {
  const url = new URL(input);
  if (url.protocol !== "https:") throw new Error("HTTPS required");
  if (
    ["www.facebook.com", "facebook.com"].includes(url.hostname) &&
    /\/videos\/\d+\/?$/.test(url.pathname)
  ) {
    return (
      "https://www.facebook.com/plugins/video.php?show_text=false&href=" +
      encodeURIComponent(url.href)
    );
  }
  const id = youtubeId(input);
  if (!id) throw new Error("Unsupported video link");
  return "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
}
