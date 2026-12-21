"use server";
import { checkAccess } from "@/server/access";
import { feedUrl, parseChannelFeed } from "@/lib/channel-feed.mjs";

export async function recentVideos() {
  await checkAccess("/admin/videos");
  const signal = AbortSignal.timeout(8000);
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(feedUrl, {
        cache: "no-store",
        redirect: "error",
        headers: {
          "user-agent": "Kokkhopoth/1.0 (+https://kokkhopoth.vercel.app)",
          accept: "application/atom+xml, application/xml, text/xml",
        },
        signal,
      });
      if (response.ok) return parseChannelFeed(await response.text());
      await response.body?.cancel();
      if (response.status < 500 || attempt === 1) break;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  } catch {
    // The editor can still search saved uploads or paste a link.
  }
  return null;
}
