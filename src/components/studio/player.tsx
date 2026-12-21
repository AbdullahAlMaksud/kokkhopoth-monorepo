import { useEffect, useRef, useState } from "react";
import { Download, Pause, Play, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { storyboard } from "@/lib/studio/storyboard.mjs";
import {
  renderer,
  formats,
  type Scenes,
  type Format,
  type Theme,
} from "@/lib/studio/render";
import { record, recordingType } from "@/lib/studio/record";
import { bn } from "./format";
import styles from "./studio.module.css";
type Props = {
  scenes: Scenes;
  duration: number;
  theme: Theme;
  format: Format;
  writing: boolean;
  recording: boolean;
  setRecording: (value: boolean) => void;
};
export function StudioPlayer({
  scenes,
  duration,
  theme,
  format,
  writing,
  recording,
  setRecording,
}: Props) {
  const [error, setError] = useState("");
  const valid = scenes.length > 0 && scenes.length <= 15;
  const [playing, setPlaying] = useState(false);

  const [time, setTime] = useState(0);
  const [download, setDownload] = useState<{ url: string; ext: string }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((time: number) => void) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    setReady(false);
    setDownload(undefined);
    setPlaying(false);
    setTime(0);
    draw.current = null;
    async function prepare() {
      await document.fonts.load(
        '700 64px "Noto Serif Bengali Variable"',
        "কক্ষপথ Video",
      );
      if (disposed || !canvas.current) return;
      draw.current = renderer(
        canvas.current,
        valid ? scenes : storyboard("কক্ষপথ"),
        theme,
        format,
      );
      draw.current(0);
      setReady(true);
    }
    prepare().catch(() => {
      if (!disposed) setError("প্রিভিউ লোড করা যায়নি। পেজটি আবার খুলুন।");
    });
    return () => {
      disposed = true;
      abort.current?.abort();
    };
  }, [scenes, valid, theme, format]);

  useEffect(
    () => () => {
      if (download) URL.revokeObjectURL(download.url);
    },
    [download],
  );

  const position = useRef(0);
  function seek(value: number) {
    position.current = value;
    setTime(value);
    draw.current?.(value);
  }
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const start = performance.now() - position.current * 1000;
    function tick() {
      const value = Math.min(duration, (performance.now() - start) / 1000);
      seek(value);
      if (value < duration) id = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, duration]);

  async function exportVideo() {
    if (!canvas.current || !draw.current || !valid) return;
    if (!recordingType()) {
      setError(
        "এই ব্রাউজারে ভিডিও রেকর্ড করা যায় না। হালনাগাদ Chrome ব্যবহার করুন।",
      );
      return;
    }
    setError("");
    setPlaying(false);
    setRecording(true);
    setDownload(undefined);
    const controller = new AbortController();
    abort.current = controller;
    try {
      const file = await record(
        canvas.current,
        seek,
        duration,
        controller.signal,
      );
      if (!controller.signal.aborted)
        setDownload({
          url: URL.createObjectURL(file),
          ext: file.type.split("/")[1],
        });
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof DOMException && e.name === "AbortError"
            ? "ট্যাব বদলানোয় রেকর্ডিং বন্ধ হয়েছে। আবার শুরু করুন।"
            : "ভিডিও তৈরি করা যায়নি। আবার চেষ্টা করুন।",
        );
    } finally {
      abort.current = null;
      setRecording(false);
      seek(0);
    }
  }
  return (
    <div className={styles.player}>
      <div className={styles.stage}>
        <canvas
          ref={canvas}
          aria-label="ভিডিও প্রিভিউ"
          style={{ aspectRatio: formats[format].join("/") }}
        />
      </div>
      <div className={styles.controls}>
        <Button
          variant="ghost"
          size="icon"
          aria-label={playing ? "বিরতি" : "প্রিভিউ চালান"}
          disabled={!ready || !valid || recording}
          onClick={() => {
            position.current = time >= duration ? 0 : time;
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <input
          aria-label="ভিডিওর সময়"
          type="range"
          min={0}
          max={duration || 1}
          step={0.01}
          disabled={!valid || !ready || recording}
          value={time}
          onChange={(e) => {
            setPlaying(false);
            seek(Number(e.target.value));
          }}
        />
        <small>
          {bn(Math.floor(time))} / {bn(duration)} সে.
        </small>
      </div>
      {recording ? (
        <Button variant="outline" onClick={() => abort.current?.abort()}>
          <X />
          বাতিল করুন · {bn(Math.floor((time / duration) * 100))}%
        </Button>
      ) : download ? (
        <Button asChild>
          <a
            href={download.url}
            download={"kokkhopoth-" + theme + "." + download.ext}
          >
            <Download />
            ডাউনলোড করুন ({download.ext.toUpperCase()})
          </a>
        </Button>
      ) : (
        <Button onClick={exportVideo} disabled={!ready || !valid || writing}>
          <Video />
          ভিডিও তৈরি করুন
        </Button>
      )}
      <small>
        {recording
          ? "ভিডিও তৈরি হচ্ছে। এই ট্যাবেই থাকুন।"
          : "শব্দহীন ভিডিও · " +
            formats[format].join(" × ") +
            " · ব্রাউজারেই তৈরি হবে"}
      </small>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
