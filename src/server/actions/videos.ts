"use server";
import { checkAccess } from "@/server/access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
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
  await query(
    "INSERT INTO channel_videos (youtube_id,title,published) VALUES ($1,$2,$3) ON CONFLICT (youtube_id) DO UPDATE SET title=excluded.title, published=excluded.published, updated=now()",
    [id, title, form.get("state") === "publish"],
  );
  for (const path of ["/", "/videos", "/admin/videos", "/admin/views"])
    revalidatePath(path);
  revalidatePath("/(reader)/videos/[id]", "page");
  redirect("/admin/videos?updated=1");
}
