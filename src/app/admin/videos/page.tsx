import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAccess, Screen } from "../screen";
import { query } from "@/lib/db";
import { listUploads } from "@/lib/channel-videos";
import { embedUrl } from "@/lib/video.mjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata = { title: "চ্যানেলের ভিডিও" };

async function saveVideo(form: FormData) {
  "use server";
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

export default async function ManageVideos({
  searchParams,
}: {
  searchParams: Promise<{ invalid?: string; updated?: string }>;
}) {
  await checkAccess("/admin/videos");
  const [videos, params] = await Promise.all([listUploads(true), searchParams]);
  return (
    <Screen section="videos">
      <h2 className="text-xl font-bold">চ্যানেলের ভিডিও</h2>
      <p className="my-2 text-sm">
        একই লিংক আবার দিলে আগের ভিডিওর শিরোনাম ও প্রকাশের অবস্থা বদলাবে।
      </p>
      {params.invalid && (
        <p role="alert" className="text-red-700">
          শিরোনাম ও সঠিক YouTube লিংক দিন।
        </p>
      )}
      {params.updated && <p role="status">ভিডিও সংরক্ষণ করা হয়েছে।</p>}
      <form action={saveVideo} className="editor my-6">
        <label>
          ভিডিওর শিরোনাম
          <Input required name="title" maxLength={180} />
        </label>
        <label>
          YouTube বা Shorts লিংক
          <Input
            required
            name="url"
            type="url"
            maxLength={1000}
            placeholder="https://www.youtube.com/shorts/…"
          />
        </label>
        <div className="full flex flex-wrap gap-3">
          <Button name="state" value="draft" variant="outline">
            খসড়া রাখুন
          </Button>
          <Button name="state" value="publish">
            প্রকাশ করুন
          </Button>
        </div>
      </form>
      {videos.map((v) => (
        <form
          key={v.youtube_id}
          className="entry desk-row py-4"
          action={saveVideo}
        >
          <div>
            <small>
              {v.published ? "প্রকাশিত" : "খসড়া"} ·{" "}
              <a
                className="underline"
                href={"https://youtu.be/" + v.youtube_id}
                target="_blank"
                rel="noopener"
              >
                YouTube-এ দেখুন
              </a>
            </small>
            <Input
              aria-label={"শিরোনাম · " + v.title}
              name="title"
              className="my-2"
              required
              maxLength={180}
              defaultValue={v.title}
            />
            <input
              type="hidden"
              name="url"
              value={"https://youtu.be/" + v.youtube_id}
            />
          </div>
          <Button name="state" value={v.published ? "publish" : "draft"}>
            সংরক্ষণ
          </Button>
          <Button
            name="state"
            value={v.published ? "draft" : "publish"}
            variant="outline"
          >
            {v.published ? "প্রকাশ তুলে নিন" : "প্রকাশ করুন"}
          </Button>
        </form>
      ))}
    </Screen>
  );
}
