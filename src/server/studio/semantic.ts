import { library, shotsFor } from "@/lib/studio/motion/plan";
import { join } from "node:path";
import { clips, footage } from "@/lib/studio/footage";
import { entries } from "@/lib/db";
import { storyboard } from "@/lib/studio/storyboard.mjs";

async function load() {
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowRemoteModels = false;
  env.localModelPath = join(process.cwd(), ".models");
  return pipeline("feature-extraction", "e5", {
    dtype: "q8",
    session_options: { intraOpNumThreads: 2, interOpNumThreads: 1 },
  });
}

let model: ReturnType<typeof load> | undefined;
async function search(queries: string[], documents: string[]) {
  const extractor = await (model ??= load().catch((error) => {
    model = undefined;
    throw error;
  }));
  const inputs = [
    ...queries.map((q) => "query: " + q),
    ...documents.map((d) => "passage: " + d),
  ];
  const vectors: number[][] = [];
  for (let i = 0; i < inputs.length; i += 5) {
    const tensor = await extractor(inputs.slice(i, i + 5), {
      pooling: "mean",
      normalize: true,
    });
    vectors.push(...(tensor.tolist() as number[][]));
    tensor.dispose();
  }
  const docs = vectors.slice(queries.length);
  return vectors.slice(0, queries.length).map((q) =>
    docs
      .map((d, i) => ({
        i,
        score: d.reduce((sum, x, k) => sum + x * q[k], 0),
      }))
      .sort((a, b) => b.score - a.score),
  );
}

export async function planMotion(script: string) {
  const scenes = storyboard(script);
  const matches = await search(
    scenes.map((s) => s.text),
    library.map((c) => c.description),
  );
  return shotsFor(
    scenes,
    matches.map((ranking) => library[ranking[0].i].id),
  );
}

export async function selectFootage(script: string) {
  const scenes = storyboard(script);
  const matches = await search(
    scenes.map((s) => s.text),
    clips.map((c) => footage[c].description),
  );
  return matches.map((ranking) => clips[ranking[0].i]);
}

// Extractive drafts only use public copy. The editor confirms relevance before export.
export async function extractDraft(idea: string) {
  const articles = (await entries()).slice(0, 24).map((e) => e.story);
  if (!articles.length) return null;
  const [matches] = await search(
    [idea],
    articles.map(
      (a) => a.title + " " + a.paragraphs.map((p) => p.slice(0, 110)).join(" "),
    ),
  );
  // Exact topic words help distinguish near neighbours such as sunrise and the solar cycle.
  const words = Array.from(
    new Set(
      idea
        .normalize()
        .split(/[^\p{L}\p{M}\p{N}]+/u)
        .filter((w) => w.length > 3),
    ),
  );
  const ranked = matches
    .map(({ i, score }) => {
      const article = articles[i];
      const text = [article.title, ...article.paragraphs].join(" ").normalize();
      const overlap = words.filter((w) => text.includes(w)).length;
      return {
        article,
        score: score + (0.07 * overlap) / Math.max(1, words.length),
      };
    })
    .sort((a, b) => b.score - a.score);
  const [first, ...alternatives] = ranked
    .slice(0, 3)
    .map(({ article }) => excerpt(article));
  return { ...first, alternatives };
}

function excerpt(best: { title: string; id: string; paragraphs: string[] }) {
  const lines: string[] = [];
  for (const sentence of best.paragraphs.join(" ").split(/(?<=[।!?])\s+/)) {
    const candidate = [...lines, sentence].join("\n");
    if (candidate.length > 1200 || storyboard(candidate).length > 8) break;
    lines.push(sentence);
  }
  return {
    title: best.title,
    script: lines.join("\n") || best.title,
    id: best.id,
  };
}
