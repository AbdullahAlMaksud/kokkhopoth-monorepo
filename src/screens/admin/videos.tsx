import { saveVideo } from "@/server/actions/videos";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { listUploads } from "@/lib/channel-videos";
import { VideoEntry } from "@/components/admin/video-entry";
import { VideoActions } from "@/components/admin/video-actions";
import { ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";

export const metadata = { title: "চ্যানেলের ভিডিও" };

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
        চ্যানেল থেকে ভিডিও বেছে নিন অথবা শিরোনাম ও লিংক দিন। একই লিংক দিলে আগের
        ভিডিও আপডেট হবে।
      </p>
      {params.invalid && (
        <p role="alert" className="text-red-700">
          শিরোনাম ও সঠিক YouTube লিংক দিন।
        </p>
      )}
      {params.updated && <p role="status">ভিডিও সংরক্ষণ করা হয়েছে।</p>}
      <VideoEntry saved={videos} />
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
                YouTube-এ দেখুন <ExternalLink className="inline size-3" />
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
          <VideoActions published={v.published} />
        </form>
      ))}
    </Screen>
  );
}
