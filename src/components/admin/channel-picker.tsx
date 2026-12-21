"use client";
import { useState, useTransition } from "react";
import { ArrowUpRight, Plus, RefreshCw, Search, X } from "lucide-react";
import { youtube } from "@/lib/channel.mjs";
import type { Upload } from "@/lib/channel-videos";
import { findVideos, type ChannelVideo } from "@/lib/video-search";
import { recentVideos } from "@/server/actions/channel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VideoThumbnail } from "@/components/video-thumbnail";

type Props = { saved: Upload[]; onSelect: (video: ChannelVideo) => void };

export function ChannelPicker({ saved, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<ChannelVideo[]>([]);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  function refresh() {
    setFailed(false);
    start(async () => {
      const videos = await recentVideos();
      if (videos) setRecent(videos);
      else setFailed(true);
    });
  }

  const results = findVideos(recent, saved, query);
  return (
    <div className="mt-5">
      <Button
        type="button"
        variant="outline"
        aria-expanded={open}
        onClick={() => {
          if (!open && !recent.length && !pending) refresh();
          setOpen(!open);
        }}
      >
        {open ? (
          <>
            <X /> সার্চ বন্ধ করুন
          </>
        ) : (
          <>
            <Search /> চ্যানেল থেকে খুঁজুন
          </>
        )}
      </Button>
      {open && (
        <section
          aria-label="কক্ষপথের ভিডিও খুঁজুন"
          className="mt-3 rounded-2xl border bg-slate-50 p-3 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <Input
              type="search"
              autoFocus
              className="h-11 bg-white"
              value={query}
              aria-label="শিরোনাম বা ভিডিও আইডি"
              placeholder="শিরোনাম বা ভিডিও আইডি লিখুন"
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              aria-label="আবার লোড করুন"
              disabled={pending}
              onClick={refresh}
            >
              <RefreshCw className={pending ? "animate-spin" : ""} />
            </Button>
          </div>
          <p aria-live="polite" className="my-3 text-sm text-slate-600">
            {pending
              ? "কক্ষপথ থেকে সাম্প্রতিক ভিডিও আনা হচ্ছে…"
              : failed
                ? "YouTube থেকে নতুন ভিডিও আনা যায়নি। নিচের তালিকায় খুঁজুন বা আবার চেষ্টা করুন।"
                : "কক্ষপথের সাম্প্রতিক পাবলিক ভিডিও ও সাইটে সংরক্ষিত ভিডিও।"}
          </p>
          <div className="max-h-80 overflow-y-auto rounded-xl bg-white divide-y">
            {results.map(({ video, local }) => (
              <button
                type="button"
                key={video.youtube_id}
                className="flex w-full items-center gap-3 p-3 text-left hover:bg-blue-50 focus-visible:bg-blue-50 focus-visible:outline-inset"
                onClick={() => {
                  setOpen(false);
                  onSelect(local ?? video);
                }}
              >
                <span className="shrink-0 overflow-hidden rounded-lg [&_img]:h-14 [&_img]:w-20 [&_img]:object-cover sm:[&_img]:w-24">
                  <VideoThumbnail
                    clip={{ youtubeId: video.youtube_id, image: "orbit" }}
                  />
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold sm:text-base">
                  {video.title}
                  <span className="mt-1 block text-xs font-medium text-slate-600">
                    {local ? (local.published ? "প্রকাশিত" : "খসড়া") : "নতুন"} ·{" "}
                    {video.youtube_id}
                  </span>
                </span>
                <Plus className="size-4 shrink-0" />
              </button>
            ))}
          </div>
          {!pending && !results.length && (
            <p className="py-3">
              কোনো ভিডিও পাওয়া যায়নি। নিচে সরাসরি লিংক দিতে পারেন।
            </p>
          )}
          <Button asChild variant="link" className="mt-2">
            <a
              href={
                query.trim()
                  ? youtube +
                    "/search?query=" +
                    encodeURIComponent(query.trim())
                  : youtube + "/videos"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              YouTube চ্যানেলে আরও দেখুন <ArrowUpRight />
            </a>
          </Button>
        </section>
      )}
    </div>
  );
}
