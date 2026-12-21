"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Pause, Play, Sparkles, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { storyboard } from "@/lib/studio/storyboard.mjs";
import {
  renderer,
  themes,
  formats,
  type Format,
  type Theme,
} from "@/lib/studio/render";
import { record, recordingType } from "@/lib/studio/record";
import { writeScript } from "./script";
import styles from "./studio.module.css";

const example = {
  idea: "চাঁদের একই পিঠ কেন দেখি?",
  script:
    "পৃথিবী থেকে চাঁদের প্রায় একই পিঠ দেখি কেন?\nচাঁদও কিন্তু নিজের অক্ষে ঘোরে।\nনিজের অক্ষে একবার ঘুরতে চাঁদের যতটা সময় লাগে,\nপৃথিবীকে একবার প্রদক্ষিণ করতেও প্রায় ততটাই সময় লাগে।\nতাই চাঁদের একই দিক প্রায় সব সময় আমাদের দিকে থাকে।",
};
const bn = (n: number) => n.toLocaleString("bn");
export function Studio({
  enabled,
  demo = false,
}: {
  enabled: boolean;
  demo?: boolean;
}) {
  const [idea, setIdea] = useState(demo ? example.idea : "");
  const [script, setScript] = useState(demo ? example.script : "");
  const [theme, setTheme] = useState<Theme>("orbit");
  const [format, setFormat] = useState<Format>("৯:১৬");
  const [writing, setWriting] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [time, setTime] = useState(0);
  const [download, setDownload] = useState<{ url: string; ext: string }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((time: number) => void) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  const scenes = useMemo(() => storyboard(script), [script]);
  const duration = scenes.reduce((n, s) => n + s.seconds, 0);
  const valid = scenes.length > 0 && scenes.length <= 15;
  const locked = recording || writing;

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

  async function generate() {
    setWriting(true);
    setError("");
    setSuggestion("");
    try {
      const result = await writeScript(idea);
      if (result.script) {
        if (script.trim()) setSuggestion(result.script);
        else setScript(result.script);
      } else setError(result.error || "স্ক্রিপ্ট পাওয়া যায়নি।");
    } catch {
      setError("সংযোগ যাচাই করে আবার চেষ্টা করুন।");
    } finally {
      setWriting(false);
    }
  }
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
    <>
      <div className={styles.title}>
        <h2>ভিডিও স্টুডিও</h2>
        {demo && <small>কক্ষপথ · প্রিভিউ</small>}
      </div>
      <div className={styles.grid}>
        <fieldset disabled={locked} className={styles.fields}>
          <div>
            <div className={styles.row}>
              <label htmlFor="idea">আইডিয়া</label>
              {!idea && !script && (
                <button
                  className={styles.link}
                  onClick={() => {
                    setIdea(example.idea);
                    setScript(example.script);
                  }}
                >
                  নমুনা দেখুন
                </button>
              )}
            </div>
            <Textarea
              id="idea"
              maxLength={500}
              placeholder={example.idea}
              value={idea}
              onChange={(e) => {
                setIdea(e.target.value);
                setSuggestion("");
              }}
            />
            {enabled ? (
              <>
                <Button disabled={!idea.trim()} onClick={generate}>
                  <Sparkles />
                  {writing ? "স্ক্রিপ্ট লিখছে…" : "AI দিয়ে স্ক্রিপ্ট লিখুন"}
                </Button>
                <small>শুধু আইডিয়াটি Gemini-তে যাবে। ব্যক্তিগত তথ্য দেবেন না।</small>
              </>
            ) : (
              <small>
                {demo
                  ? "এই প্রিভিউতে AI বন্ধ। নমুনা বদলে নিজের স্ক্রিপ্ট লিখে দেখুন।"
                  : "AI চালু করতে সার্ভারে GEMINI_API_KEY দিন। নিজেও স্ক্রিপ্ট লিখতে পারেন।"}
              </small>
            )}
          </div>
          {suggestion && (
            <div className={styles.suggestion}>
              <strong>AI-এর প্রস্তাব</strong>
              <p>{suggestion}</p>
              <div className={styles.row}>
                <Button
                  onClick={() => {
                    setScript(suggestion);
                    setSuggestion("");
                  }}
                >
                  বর্তমান লেখা বদলান
                </Button>
                <Button variant="outline" onClick={() => setSuggestion("")}>
                  বাদ দিন
                </Button>
              </div>
            </div>
          )}
          <div>
            <div className={styles.row}>
              <label htmlFor="script">স্ক্রিপ্ট</label>
              <small>
                {bn(scenes.length)} দৃশ্য · {bn(duration)} সেকেন্ড
              </small>
            </div>
            <Textarea
              id="script"
              maxLength={1200}
              placeholder="প্রতি লাইনে একটি দৃশ্য লিখুন…"
              value={script}
              onChange={(e) => setScript(e.target.value)}
            />
            {scenes.length > 15 ? (
              <p role="alert">সর্বোচ্চ ১৫টি দৃশ্য রাখা যাবে। স্ক্রিপ্ট ছোট করুন।</p>
            ) : (
              <small>
                প্রতি বাক্যে নতুন দৃশ্য শুরু হবে। দীর্ঘ বাক্য নিজে থেকেই ভাগ হবে। প্রকাশের
                আগে তথ্য যাচাই করুন।
              </small>
            )}
          </div>
          <fieldset>
            <legend>ভিজ্যুয়াল স্টাইল</legend>
            <div className={styles.choices}>
              {(Object.keys(themes) as Theme[]).map((key) => (
                <button
                  key={key}
                  aria-pressed={theme === key}
                  onClick={() => setTheme(key)}
                >
                  <span className={styles[key]} />
                  {themes[key].name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>ফরম্যাট</legend>
            <div className={styles.choices}>
              {(Object.keys(formats) as Format[]).map((key) => (
                <button
                  key={key}
                  aria-pressed={format === key}
                  onClick={() => setFormat(key)}
                >
                  {key} · {key === "৯:১৬" ? "রিলস" : "ল্যান্ডস্কেপ"}
                </button>
              ))}
            </div>
          </fieldset>
        </fieldset>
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
            <Button
              onClick={exportVideo}
              disabled={!ready || !valid || writing}
            >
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
      </div>
    </>
  );
}
