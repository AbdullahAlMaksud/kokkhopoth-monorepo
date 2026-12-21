"use client";
import { useRef, useState } from "react";
import type { Upload } from "@/lib/channel-videos";
import { youtubeId } from "@/lib/video.mjs";
import { saveVideo } from "@/server/actions/videos";
import { Input } from "@/components/ui/input";
import { ChannelPicker } from "./channel-picker";
import { VideoActions } from "./video-actions";

export function VideoEntry({ saved }: { saved: Upload[] }) {
  const title = useRef<HTMLInputElement>(null);
  const url = useRef<HTMLInputElement>(null);
  const [id, setId] = useState<string>();
  const existing = saved.find((video) => video.youtube_id === id);
  return (
    <>
      <ChannelPicker
        saved={saved}
        onSelect={(video) => {
          if (!title.current || !url.current) return;
          title.current.value = video.title;
          url.current.value = "https://youtu.be/" + video.youtube_id;
          setId(video.youtube_id);
          title.current.focus();
        }}
      />
      <form
        action={saveVideo}
        onReset={() => setId(undefined)}
        className="editor my-6"
      >
        <label>
          ভিডিওর শিরোনাম
          <Input ref={title} required name="title" maxLength={180} />
        </label>
        <label>
          YouTube বা Shorts লিংক
          <Input
            ref={url}
            required
            name="url"
            type="url"
            maxLength={1000}
            onChange={(e) => setId(youtubeId(e.target.value))}
            placeholder="https://www.youtube.com/shorts/…"
          />
        </label>
        {existing && (
          <p className="full" aria-live="polite">
            এই ভিডিওটি {existing.published ? "প্রকাশিত" : "খসড়ায় আছে"}। সংরক্ষণ
            করলে আগের শিরোনাম আপডেট হবে।
          </p>
        )}
        <div className="full flex flex-wrap gap-3">
          <VideoActions published={existing?.published} />
        </div>
      </form>
    </>
  );
}
