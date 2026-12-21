"use client";
import { useState, useEffect } from "react";
import { ArrowUpRight, Download, Film, Sparkles } from "lucide-react";
import { clips, footage, type Clip } from "@/lib/studio/footage";
import type { Theme, Format, Scenes } from "@/lib/studio/render";
import { Button } from "@/components/ui/button";
import { studioTool } from "./tools";
import { bn } from "./format";
import styles from "./ai-editor.module.css";

type Props = {
  script: string;
  scenes: Scenes;
  theme: Theme;
  format: Format;
  director: "Qwen" | "Gemini" | null;
};
export function AiEditor({ script, scenes, theme, format, director }: Props) {
  const [selected, setSelected] = useState<Clip[]>([]);
  const [film, setFilm] = useState("");
  const [task, setTask] = useState<AbortController>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const valid = scenes.length > 0 && scenes.length <= 15;
  useEffect(() => () => task?.abort(), [task]);
  useEffect(
    () => () => {
      if (film) URL.revokeObjectURL(film);
    },
    [film],
  );
  async function run(tool: "plan" | "render" | "director") {
    const controller = new AbortController();
    setTask(controller);
    setFilm("");
    setError("");
    setStatus(
      tool === "render"
        ? "বাংলা ক্যাপশন বসিয়ে FFmpeg ভিডিও বানাচ্ছে…"
        : tool === "director"
          ? director + " ফুটেজের তালিকা দেখে দৃশ্য সাজাচ্ছে…"
          : "E5 প্রতিটি বাক্যের সঙ্গে ফুটেজ মেলাচ্ছে। প্রথমবার একটু সময় লাগতে পারে।",
    );
    try {
      if (tool === "director") {
        const { direct } = await import("@/server/actions/direct");
        const result = await direct(script, theme, format);
        if (!result.clips) throw new Error(result.error);
        if (!controller.signal.aborted) setSelected(result.clips as Clip[]);
      } else if (tool === "plan") {
        const r = await studioTool(
          "plan",
          { tool: "select", script },
          controller.signal,
        );
        setSelected((await r.json()).clips);
      } else {
        const r = await studioTool(
          "render",
          { script, clips: selected, format, theme },
          controller.signal,
        );
        setFilm(URL.createObjectURL(await r.blob()));
      }
      setStatus(
        tool === "render"
          ? "MP4 প্রস্তুত। পেজ ছাড়ার আগে ডাউনলোড করুন।"
          : "প্রতিটি দৃশ্য দেখে প্রয়োজনে ক্লিপ বদলান।",
      );
    } catch (e) {
      setStatus("");
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : "আবার চেষ্টা করুন।");
    } finally {
      setTask(undefined);
    }
  }
  return (
    <div className={styles.box} id="ai-edit">
      <h3>
        <Film size={20} /> ফুটেজ দিয়ে ভিডিও
      </h3>
      <p>
        NASA-র তিনটি ক্লিপ থেকে AI দৃশ্য বাছবে। বাংলা ক্যাপশনসহ শব্দহীন MP4 তৈরি হবে
        সার্ভারে।
      </p>
      <div className={styles.actions}>
        <Button disabled={!valid || !!task} onClick={() => run("plan")}>
          <Sparkles /> AI দিয়ে ফুটেজ বাছুন
        </Button>
        <Button
          variant="outline"
          disabled={!valid || !!task}
          onClick={() => {
            setFilm("");
            setSelected(scenes.map(() => "moon"));
            setError("");
            setStatus("");
          }}
        >
          নিজে বাছুন
        </Button>
        {director && (
          <Button
            disabled={!valid || !!task}
            variant="outline"
            onClick={() => run("director")}
          >
            {director} দিয়ে দৃশ্য সাজান
          </Button>
        )}
      </div>
      {status && <p role="status">{status}</p>}
      {error && <p role="alert">{error}</p>}
      {selected.map((clip, i) => (
        <label key={i} className={styles.shot}>
          <span>
            {bn(i + 1)}. {scenes[i].text}
          </span>
          <select
            aria-label={"দৃশ্য " + bn(i + 1)}
            disabled={!!task}
            value={clip}
            onChange={(e) => {
              setFilm("");
              setStatus("");
              setSelected(
                selected.map((c, j) =>
                  j === i ? (e.target.value as Clip) : c,
                ),
              );
            }}
          >
            {clips.map((c) => (
              <option key={c} value={c}>
                {footage[c].title}
              </option>
            ))}
          </select>
        </label>
      ))}
      {selected.length > 0 && (
        <div className={styles.actions}>
          <Button disabled={!!task} onClick={() => run("render")}>
            সার্ভারে MP4 বানান
          </Button>
          {Array.from(new Set(selected)).map((c) => (
            <a
              key={c}
              target="_blank"
              rel="noreferrer"
              href={footage[c].source}
            >
              {footage[c].title}{" "}
              <ArrowUpRight size={15} className="inline" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
      {task && (
        <Button variant="outline" onClick={() => task.abort()}>
          অপেক্ষা বন্ধ করুন
        </Button>
      )}
      {film && (
        <>
          <video
            playsInline
            controls
            src={film}
            aria-label="সার্ভারে তৈরি ভিডিও"
          />
          <Button asChild>
            <a href={film} download="kokkhopoth.mp4">
              <Download />
              MP4 ডাউনলোড
            </a>
          </Button>
        </>
      )}
    </div>
  );
}
