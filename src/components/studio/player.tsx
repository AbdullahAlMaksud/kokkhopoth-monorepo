import { useEffect, useRef, useState } from "react";
import { Download, Pause, Play, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { frameAt, storyboard } from "@/lib/studio/storyboard.mjs";
import {
  renderer,
  formats,
  type Scenes,
  type Format,
  type Theme,
} from "@/lib/studio/render";
import type { Cut } from "@/lib/studio/motion/plan";
import type { Stage } from "@/lib/studio/motion/stage";
import { compose } from "@/lib/studio/motion/composite";
import { encode } from "@/lib/studio/motion/export";
import { shotsFor } from "@/lib/studio/motion/plan";
import { bn } from "./format";
import styles from "./studio.module.css";
type Props = {
  scenes: Scenes;
  cuts?: Cut[];
  cue: { time: number };
  onScene: (index: number) => void;
  duration: number;
  theme: Theme;
  format: Format;
  writing: boolean;
  recording: boolean;
  setRecording: (value: boolean) => void;
};
export function StudioPlayer({
  scenes,
  cuts,
  cue,
  onScene,
  duration,
  theme,
  format,
  writing,
  recording,
  setRecording,
}: Props) {
  const stage = useRef<Promise<Stage> | null>(null);
  const [engine, setEngine] = useState("");
  const [method, setMethod] = useState("");
  const position = useRef(0);
  const [error, setError] = useState("");
  const valid = scenes.length > 0 && scenes.length <= 15;
  const [playing, setPlaying] = useState(false);

  const [time, setTime] = useState(0);
  const [download, setDownload] = useState<{ url: string; ext: string }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((time: number) => void) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(
    () => () => {
      stage.current?.then((s) => s.dispose()).catch(() => {});
      stage.current = null;
    },
    [],
  );
  useEffect(() => setDownload(undefined), [scenes, format, theme]);
  useEffect(() => {
    let disposed = false;
    setReady(false);
    setError("");
    setPlaying(false);
    draw.current = null;
    const start = cue.time < duration ? cue.time : 0;
    position.current = start;
    setTime(start);
    onScene(valid ? frameAt(scenes, start).index : 0);
    async function prepare() {
      await Promise.all([
        document.fonts.load('700 64px "Noto Serif Bengali Variable"', "কক্ষপথ"),
        document.fonts.load('700 64px "Noto Serif Variable"', "Video"),
      ]);
      if (disposed || !canvas.current) return;
      const fallback = storyboard("কক্ষপথ");
      if (cuts) {
        stage.current ??= import("@/lib/studio/motion/stage").then((m) =>
          m.createStage(),
        );
        const world = await stage.current;
        if (disposed || !canvas.current) return;
        draw.current = compose(
          canvas.current,
          world,
          valid
            ? cuts
            : [{ ...fallback[0], ...shotsFor(fallback)[0], model: "lunar" }],
          theme,
          format,
        );
        setEngine("৩ডি");
      } else {
        draw.current = renderer(
          canvas.current,
          valid ? scenes : fallback,
          theme,
          format,
        );
        setEngine("২ডি");
      }
      draw.current(start);
      setReady(true);
    }
    prepare().catch(() => {
      if (disposed) return;
      stage.current?.then((s) => s.dispose()).catch(() => {});
      stage.current = null;
      setError(
        cuts
          ? "৩ডি চালু হয়নি। WebGL 2 ও হার্ডওয়্যার অ্যাক্সেলারেশন চালু করুন অথবা ২ডি গ্রাফিক্স বাছুন।"
          : "প্রিভিউ লোড করা যায়নি।",
      );
    });
    return () => {
      disposed = true;
      abort.current?.abort();
    };
  }, [scenes, cuts, cue, valid, theme, format, duration, onScene]);

  useEffect(
    () => () => {
      if (download) URL.revokeObjectURL(download.url);
    },
    [download],
  );

  function seek(value: number) {
    position.current = value;
    setTime(value);
    if (valid && cuts) onScene(frameAt(scenes, value).index);
    draw.current?.(value);
  }
  useEffect(() => {
    if (!playing || !ready) return;
    let id = 0;
    const start = performance.now() - position.current * 1000;
    function tick() {
      const value = Math.min(duration, (performance.now() - start) / 1000);
      try {
        seek(value);
      } catch {
        setPlaying(false);
        setError("প্রিভিউ বন্ধ হয়েছে। ২ডি গ্রাফিক্স বাছুন অথবা পেজটি আবার খুলুন।");
        return;
      }
      if (value < duration) id = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, duration, ready]);

  async function exportVideo() {
    if (!canvas.current || !draw.current || !valid) return;
    seek(0);
    setMethod("এনকোডার প্রস্তুত হচ্ছে…");
    setError("");
    setPlaying(false);
    setRecording(true);
    setDownload(undefined);
    const controller = new AbortController();
    abort.current = controller;
    try {
      const file = await encode(
        canvas.current,
        seek,
        duration,
        controller.signal,
        setMethod,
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
      if (canvas.current) {
        try {
          seek(0);
        } catch {
          setReady(false);
        }
      }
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
        <>
          <video
            aria-label="তৈরি ভিডিও"
            src={download.url}
            controls
            playsInline
            className="max-h-72 w-full rounded-xl bg-black"
          />
          <Button asChild>
            <a
              href={download.url}
              download={"kokkhopoth-" + theme + "." + download.ext}
            >
              <Download />
              ডাউনলোড করুন ({download.ext.toUpperCase()})
            </a>
          </Button>
        </>
      ) : (
        <Button onClick={exportVideo} disabled={!ready || !valid || writing}>
          <Video />
          ভিডিও তৈরি করুন
        </Button>
      )}
      <small>
        {recording
          ? method
          : !ready
            ? error
              ? ""
              : "প্রিভিউ তৈরি হচ্ছে…"
            : engine +
              " · শব্দহীন ভিডিও · " +
              formats[format].join(" × ") +
              " · ব্রাউজারেই তৈরি হবে"}
      </small>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
