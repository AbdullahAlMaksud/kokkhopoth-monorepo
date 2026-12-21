"use client";

import { useMemo, useState } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { storyboard } from "@/lib/studio/storyboard.mjs";
import { Direction, useDirection } from "./direction";
import { VisualSettings } from "./visual-settings";
import { type Format, type Theme } from "@/lib/studio/render";
import { bn } from "./format";
import { LocalVideo } from "./local-video";
import { DraftSources, type Draft } from "./draft-sources";
import { AiEditor } from "./ai-editor";
import { studioTool } from "./tools";
import { StudioPlayer } from "./player";
import { writeScript } from "@/server/actions/script";
import styles from "./studio.module.css";

const example = {
  idea: "চাঁদের একই পিঠ কেন দেখি?",
  script:
    "পৃথিবী থেকে চাঁদের প্রায় একই পিঠ দেখি কেন?\nচাঁদও কিন্তু নিজের অক্ষে ঘোরে।\nনিজের অক্ষে একবার ঘুরতে চাঁদের যতটা সময় লাগে,\nপৃথিবীকে একবার প্রদক্ষিণ করতেও প্রায় ততটাই সময় লাগে।\nতাই চাঁদের একই দিক প্রায় সব সময় আমাদের দিকে থাকে।",
};

export function Studio({
  enabled,
  local = false,
  demo = false,
}: {
  enabled: boolean;
  demo?: boolean;
  local?: boolean;
}) {
  const [idea, setIdea] = useState(demo ? example.idea : "");
  const [script, setScript] = useState(demo ? example.script : "");
  const [theme, setTheme] = useState<Theme>("orbit");
  const [format, setFormat] = useState<Format>("৯:১৬");
  const [writing, setWriting] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const scenes = useMemo(() => storyboard(script), [script]);
  const direction = useDirection(scenes);
  const director = enabled ? (local ? "Qwen" : "Gemini") : null;
  const timeline = direction.motion ? direction.cuts : scenes;
  const duration = timeline.reduce((n, s) => n + s.seconds, 0);

  const locked = recording || writing || direction.planning;

  const [sources, setSources] = useState<Draft[]>([]);
  async function generate(local = false) {
    setWriting(true);
    setExtracting(local);
    setError("");
    setSuggestion("");
    try {
      setSources([]);
      const result = local
        ? await (await studioTool("plan", { tool: "extract", idea })).json()
        : await writeScript(idea);
      if (local) setSources([result, ...result.alternatives]);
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
  return (
    <>
      <div className={styles.title}>
        <h2>৩ডি ভিডিও স্টুডিও</h2>
        {demo ? (
          <small>কক্ষপথ · ডেমো</small>
        ) : (
          <a href="#ai-edit" className={styles.link}>
            ফুটেজ দিয়ে ভিডিও <ArrowDown className="inline size-4" />
          </a>
        )}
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
                setSources([]);
                setSuggestion("");
              }}
            />
            {!demo && (
              <>
                <Button disabled={!idea.trim()} onClick={() => generate(true)}>
                  <Sparkles />
                  {writing && extracting
                    ? "খসড়া খুঁজছি…"
                    : "নিজের লেখা থেকে AI খসড়া"}
                </Button>
                <small>
                  কক্ষপথের প্রকাশিত লেখা থেকে E5 প্রাসঙ্গিক অংশ বাছবে। সূত্র মিলিয়ে
                  নিন।
                </small>
                {sources.length > 0 && (
                  <DraftSources
                    sources={sources}
                    onChoose={(draft) => {
                      setSources([
                        draft,
                        ...sources.filter((s) => s.id !== draft.id),
                      ]);
                      if (script.trim()) setSuggestion(draft.script);
                      else setScript(draft.script);
                    }}
                  />
                )}
              </>
            )}
            {enabled ? (
              <>
                <Button disabled={!idea.trim()} onClick={() => generate()}>
                  <Sparkles />
                  {writing && !extracting
                    ? "স্ক্রিপ্ট লিখছে…"
                    : "AI দিয়ে স্ক্রিপ্ট লিখুন"}
                </Button>
                <small>
                  {local
                    ? "লোকাল Qwen · খসড়ার ভাষা ও তথ্য যাচাই করুন।"
                    : "শুধু আইডিয়াটি Gemini-তে যাবে। ব্যক্তিগত তথ্য দেবেন না।"}
                </small>
              </>
            ) : (
              demo && (
                <small>
                  নিজের স্ক্রিপ্ট লিখুন। ডেমোতে মডেল ও ক্যামেরা নিজে বেছে নিতে
                  পারবেন।
                </small>
              )
            )}
          </div>
          {error && <p role="alert">{error}</p>}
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
          <VisualSettings
            motion={direction.motion}
            toggle={direction.toggle}
            theme={theme}
            setTheme={setTheme}
            format={format}
            setFormat={setFormat}
          />
          <Direction
            key={script}
            direction={direction}
            director={director}
            demo={demo}
            script={script}
            theme={theme}
            format={format}
          />
        </fieldset>
        <StudioPlayer
          scenes={timeline}
          cuts={direction.motion ? direction.cuts : undefined}
          cue={direction.cue}
          onScene={direction.select}
          duration={duration}
          format={format}
          theme={theme}
          writing={writing || direction.planning}
          recording={recording}
          setRecording={setRecording}
        />
      </div>
      {!demo && local && <LocalVideo script={script} format={format} />}
      {!demo && (
        <AiEditor
          key={JSON.stringify([script, theme, format])}
          script={script}
          scenes={scenes}
          theme={theme}
          format={format}
          director={director}
        />
      )}
    </>
  );
}
