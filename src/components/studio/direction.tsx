import { useMemo, useState } from "react";
import { Boxes, Camera, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  models,
  moves,
  shotsFor,
  type Cut,
  type Scene,
} from "@/lib/studio/motion/plan";
import type { Format, Theme } from "@/lib/studio/render";
import { studioTool } from "./tools";
import { bn } from "./format";
import styles from "./direction.module.css";

export function useDirection(scenes: Scene[]) {
  const [custom, save] = useState<Cut[]>([]);
  const [selected, select] = useState(0);
  const [cue, setCue] = useState({ time: 0 });
  const [motion, toggle] = useState(true);
  const [planning, setPlanning] = useState(false);
  const cuts = useMemo(() => {
    const auto = shotsFor(scenes);
    return scenes.map((scene, i) =>
      custom[i]?.text === scene.text ? custom[i] : { ...scene, ...auto[i] },
    );
  }, [scenes, custom]);
  const index = Math.max(0, Math.min(selected, cuts.length - 1));
  function jump(i: number, list = cuts) {
    select(i);
    const start = list.slice(0, i).reduce((s, c) => s + c.seconds, 0);
    setCue({ time: i === 0 ? 0 : start + 0.75 });
  }
  function edit(patch: Partial<Cut>) {
    const next = cuts.map((cut, i) =>
      i === index ? { ...cut, ...patch } : cut,
    );
    save(next);
    jump(index, next);
  }
  return {
    cuts,
    index,
    jump,
    select,
    edit,
    save,
    motion,
    toggle,
    cue,
    planning,
    setPlanning,
  };
}

type Props = {
  direction: ReturnType<typeof useDirection>;
  director: "Qwen" | "Gemini" | null;
  demo: boolean;
  script: string;
  format: Format;
  theme: Theme;
};

export function Direction({
  direction: d,
  director,
  demo,
  script,
  format,
  theme,
}: Props) {
  const [notice, setNotice] = useState("");
  const cut = d.cuts[d.index];
  const valid = cut && d.cuts.length <= 15;
  async function plan(llm: boolean) {
    d.setPlanning(true);
    setNotice("প্রতি দৃশ্যের জন্য মডেল ও ক্যামেরা বাছছি…");
    try {
      let shots;
      if (llm) {
        const { direct } = await import("@/server/actions/direct");
        const result = await direct(script, theme, format, "motion");
        if (!result.clips) throw Error(result.error);
        shots = shotsFor(d.cuts, result.clips);
      } else {
        const response = await studioTool("plan", { tool: "motion", script });
        shots = (await response.json()).shots;
      }
      const next = d.cuts.map((c, i) => ({ ...c, ...shots[i] }));
      d.save(next);
      d.jump(0, next);
      setNotice(
        (llm ? director : "E5") +
          " দিয়ে দৃশ্য সাজানো হয়েছে। প্রকাশের আগে মডেল ও ফোকাস মিলিয়ে নিন।",
      );
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : "দৃশ্য সাজানো যায়নি। নিজে বেছে নিন।",
      );
    } finally {
      d.setPlanning(false);
    }
  }
  if (!d.motion || !valid) return null;
  const [name, main, detail] = models[cut.model];
  const focus = {
    wide: "পুরো দৃশ্য",
    main,
    detail,
    shift: main + " থেকে " + detail,
  };
  const words = [...new Set(cut.text.split(/\s+/))];
  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <h3>
          <Camera size={18} /> দৃশ্য ও ক্যামেরা
        </h3>
        <button
          type="button"
          title="সব দৃশ্য আগের অবস্থায় নিন"
          onClick={() => {
            d.save([]);
            d.jump(0);
            setNotice("");
          }}
        >
          <RotateCcw size={14} /> রিসেট
        </button>
      </div>
      {!demo && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => plan(false)}>
            <Sparkles /> E5 দিয়ে সাজান
          </Button>
          {director && (
            <Button variant="outline" onClick={() => plan(true)}>
              <Boxes /> {director} টুল কল
            </Button>
          )}
        </div>
      )}
      {director === "Gemini" && (
        <small>Gemini বাছলে স্ক্রিপ্টটি Google-এ যাবে।</small>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className={styles.strip} aria-label="দৃশ্যের তালিকা">
        {d.cuts.map((c, i) => (
          <button
            key={i}
            aria-label={"দৃশ্য " + bn(i + 1)}
            title={c.text}
            aria-pressed={d.index === i}
            onClick={() => d.jump(i)}
          >
            {bn(i + 1)}
          </button>
        ))}
      </div>
      <p className={styles.caption}>{cut.text}</p>
      <div className={styles.settings}>
        <label>
          ৩ডি মডেল
          <select
            value={cut.model}
            onChange={(e) =>
              d.edit({ model: e.target.value as Cut["model"], focus: "wide" })
            }
          >
            {Object.entries(models).map(([id, [label]]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          ক্যামেরার চলন
          <select
            value={cut.move}
            onChange={(e) => d.edit({ move: e.target.value as Cut["move"] })}
          >
            {Object.entries(moves).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          ফোকাস
          <select
            value={cut.focus}
            onChange={(e) => d.edit({ focus: e.target.value as Cut["focus"] })}
          >
            {Object.entries(focus).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          শব্দে জোর দিন
          <select
            value={cut.emphasis}
            onChange={(e) => d.edit({ emphasis: e.target.value })}
          >
            <option value="">কোনোটিই নয়</option>
            {words.map((word) => (
              <option key={word} value={word}>
                {word}
              </option>
            ))}
          </select>
        </label>
        <label>
          জুম · {bn(cut.zoom)}%
          <input
            type="range"
            min={75}
            max={155}
            step={5}
            value={cut.zoom}
            onChange={(e) => d.edit({ zoom: Number(e.target.value) })}
          />
        </label>
        <label>
          সময় · {bn(cut.seconds)} সেকেন্ড
          <input
            type="range"
            min={2}
            max={12}
            value={cut.seconds}
            onChange={(e) => d.edit({ seconds: Number(e.target.value) })}
          />
        </label>
      </div>
      <small>{name} · ব্যাখ্যার জন্য আকার, দূরত্ব ও গতি বদলানো হয়েছে।</small>
    </div>
  );
}
