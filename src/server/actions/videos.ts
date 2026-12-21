"use server";
import { checkAccess } from "@/server/access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";
import { unwrap } from "@/lib/supabase/client";
import { embedUrl } from "@/lib/video.mjs";
export async function saveVideo(form: FormData) {
  await checkAccess("/admin/videos");
  const title = String(form.get("title") || "").trim();
  let id;
  try {
    const url = new URL(embedUrl(String(form.get("url") || "")));
    if (url.hostname === "www.youtube-nocookie.com")
      id = url.pathname.split("/").pop();
  } catch {
    /* Report invalid links below. */
  }
  if (!title || title.length > 180 || !id || !/^[\w-]{11}$/.test(id))
    redirect("/admin/videos?invalid=1");
  const db = await sessionClient();
  unwrap(
    await db.from("channel_videos").upsert({
      youtube_id: id,
      title,
      published: form.get("state") === "publish",
      updated: new Date().toISOString(),
    }),
  );
  for (const path of [
    "/",
    "/videos",
    "/admin/videos",
    "/admin/views",
    "/video-service",
  ])
    revalidatePath(path);
  revalidatePath("/(reader)/videos/[id]", "page");
  redirect("/admin/videos?updated=1");
}
