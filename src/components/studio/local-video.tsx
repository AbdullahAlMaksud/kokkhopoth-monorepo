"use client";
import { useState, useEffect } from "react";
import { looks } from "@/lib/studio/wan.mjs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Format } from "@/lib/studio/render";
import { studioTool } from "./tools";
import styles from "./ai-editor.module.css";

const key = "kokkhopoth-wan-job";
export function LocalVideo({
  script,
  format,
}: {
  script: string;
  format: Format;
}) {
  const [prompt, setPrompt] = useState("");
  const [look, setLook] = useState("cinema");
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [film, setFilm] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    setJob(sessionStorage.getItem(key) || "");
  }, []);
  useEffect(
    () => () => {
      if (film) URL.revokeObjectURL(film);
    },
    [film],
  );
  useEffect(() => {
    if (!job) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const response = await studioTool(
          "wan",
          { action: "poll", id: job },
          controller.signal,
        );
        if (response.status === 202) {
          timer = setTimeout(poll, 5000);
          return;
        }
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        setFilm(URL.createObjectURL(blob));
        sessionStorage.removeItem(key);
        setJob("");
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "ComfyUI-তে কাজের অবস্থা দেখুন। আবার সংযোগ করতে পেজ রিলোড করুন।",
          );
          setJob("");
        }
      }
    }
    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [job]);
  async function generate() {
    setBusy(true);
    setFilm("");
    setError("");
    try {
      const r = await studioTool("wan", {
        action: "start",
        prompt,
        format,
        look,
      });
      const { id } = await r.json();
      sessionStorage.setItem(key, id);
      setJob(id);
    } catch {
      setError(
        "এই কম্পিউটারে ComfyUI (পোর্ট ৮১৮৮) ও Wan 2.1 মডেল চালু আছে কি না দেখুন।",
      );
    } finally {
      setBusy(false);
    }
  }
  const locked = busy || !!job;
  return (
    <section className={styles.box}>
      <h3>নতুন দৃশ্য · লোকাল Wan 2.1</h3>
      <p>
        নিজের কম্পিউটারের ComfyUI দিয়ে প্রায় ৪ সেকেন্ডের ক্লিপ বানান। {format} অনুপাত
        ব্যবহার হবে। ইংরেজিতে বিষয়, নড়াচড়া ও ক্যামেরার বর্ণনা দিন।
      </p>
      <Textarea
        aria-label="দৃশ্যের বর্ণনা"
        maxLength={1200}
        value={prompt}
        disabled={locked}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="A slow orbital shot of the Moon above the Earth's blue horizon"
      />
      <div className={styles.actions}>
        {Object.entries(looks).map(([id, [label]]) => (
          <Button
            key={id}
            disabled={locked}
            variant={id === look ? "default" : "outline"}
            aria-pressed={id === look}
            onClick={() => setLook(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className={styles.actions}>
        <Button
          variant="outline"
          disabled={locked || !script.trim()}
          onClick={() => setPrompt(script)}
        >
          স্ক্রিপ্ট থেকে নিন
        </Button>
        <Button disabled={locked || !prompt.trim()} onClick={generate}>
          {locked ? "লোকাল মডেল কাজ করছে…" : "নতুন ক্লিপ বানান"}
        </Button>
        {job && (
          <Button
            variant="outline"
            onClick={() => {
              setJob("");
              sessionStorage.removeItem(key);
            }}
          >
            অপেক্ষা বন্ধ করুন
          </Button>
        )}
      </div>
      {job && (
        <p role="status">
          কাজটি ComfyUI-তে চলছে। অপেক্ষা বন্ধ করলেও GPU-র কাজ চলবে।
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {film && (
        <>
          <video controls playsInline src={film} />
          <a href={film} download="kokkhopoth-wan.mp4">
            ক্লিপ ডাউনলোড করুন
          </a>
        </>
      )}
    </section>
  );
}
