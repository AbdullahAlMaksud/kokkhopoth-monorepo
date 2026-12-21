export const models = {
  lunar: ["পৃথিবী ও চাঁদ", "পৃথিবী", "চাঁদ"],
  water: ["পানির অণু", "অক্সিজেন", "হাইড্রোজেন"],
  helix: ["ডিএনএ", "ডাবল হেলিক্স", "ক্ষারক জোড়া"],
  wave: ["তরঙ্গ", "তরঙ্গ", "তরঙ্গশীর্ষ"],
  network: ["নেটওয়ার্ক", "কেন্দ্র", "সংযোগ"],
  solar: ["সূর্য ও পৃথিবী", "সূর্য", "পৃথিবী"],
} as const;
export const moves = {
  orbit: "কক্ষপথে ঘোরা",
  push: "কাছে আসা",
  pull: "দূরে যাওয়া",
  pan: "পাশে চলা",
  crane: "ওপরে ওঠা",
  still: "স্থির ক্যামেরা",
} as const;
export type Model = keyof typeof models;
export type Move = keyof typeof moves;
export type Shot = {
  model: Model;
  move: Move;
  focus: "wide" | "main" | "detail" | "shift";
  zoom: number;
  emphasis: string;
};
export type Scene = { text: string; seconds: number };
export type Cut = Shot & Scene;
export const catalog = [
  [
    "orbit",
    "lunar",
    "orbit",
    "wide",
    "চাঁদ ও পৃথিবীর কক্ষপথ, প্রদক্ষিণ, মহাকর্ষ। Moon's orbit around Earth.",
  ],
  [
    "moon",
    "lunar",
    "push",
    "detail",
    "চাঁদের পিঠ, ঘূর্ণন, চন্দ্রপৃষ্ঠ, উপগ্রহ। Moon rotation and surface.",
  ],
  [
    "globe",
    "lunar",
    "crane",
    "main",
    "পৃথিবীর অক্ষ, পৃথিবীর ঘূর্ণন, মহাদেশ, সমুদ্র ও জলবায়ু। Rotating globe.",
  ],
  [
    "solar",
    "solar",
    "pull",
    "wide",
    "সূর্যের চারপাশে পৃথিবী, সৌরজগৎ, বছর, ঋতু। Earth's orbit around the Sun.",
  ],
  [
    "sun",
    "solar",
    "push",
    "main",
    "সূর্য, আলো, নক্ষত্র, তাপ। Sun, stars and light.",
  ],
  [
    "water",
    "water",
    "orbit",
    "wide",
    "পানির অণু, পানি, জল, H2O, আণবিক গঠন। Water molecule.",
  ],
  [
    "bond",
    "water",
    "pan",
    "shift",
    "হাইড্রোজেন অক্সিজেন পরমাণু রাসায়নিক বন্ধন। Oxygen and hydrogen bonds.",
  ],
  [
    "dna",
    "helix",
    "crane",
    "wide",
    "ডিএনএ, জিন, বংশগতি, জীববিজ্ঞান। DNA double helix and genetics.",
  ],
  [
    "base",
    "helix",
    "push",
    "detail",
    "ক্ষারক জোড়া নিউক্লিওটাইড। DNA base pairs.",
  ],
  [
    "wave",
    "wave",
    "pan",
    "wide",
    "তরঙ্গ, শব্দ, আলো, কম্পন, ঢেউ। Waves, sound and vibration.",
  ],
  [
    "crest",
    "wave",
    "push",
    "detail",
    "তরঙ্গশীর্ষ, বিস্তার, তরঙ্গদৈর্ঘ্য। Wave amplitude and wavelength.",
  ],
  [
    "network",
    "network",
    "orbit",
    "wide",
    "নেটওয়ার্ক প্রযুক্তি কম্পিউটার সংযোগ কৃত্রিম বুদ্ধিমত্তা। Network of interconnected nodes.",
  ],
  [
    "node",
    "network",
    "pan",
    "shift",
    "তথ্য আদান-প্রদান, সংকেত, ডেটা। Data transfer between nodes.",
  ],
] as const;
export const library = catalog.map(([id, model, move, focus, description]) => ({
  id,
  model,
  move,
  focus,
  description,
}));
const keywords: [RegExp, string][] = [
  [/সূর্য|solar|\bsun\b/i, "solar"],
  [/চাঁদ|চন্দ্র|moon|lunar/i, "orbit"],
  [/ডিএনএ|জিনের|বংশগতি|dna|helix/i, "dna"],
  [/পানি|অক্সিজেন|হাইড্রোজেন|water|h2o|h₂o/i, "water"],
  [/ঢেউ|তরঙ্গ|শব্দ|কম্পন|wave|sound/i, "wave"],
  [/পৃথিবী|earth/i, "globe"],
  [/নেটওয়ার্ক|কম্পিউটার|ডেটা|তথ্য|network/i, "network"],
];
export function shotsFor(scenes: Scene[], ids?: string[]): Shot[] {
  if (ids && ids.length !== scenes.length) throw Error("Incomplete shot plan");
  let last = "network";
  const cycle: Move[] = ["orbit", "push", "pan", "crane", "pull"];
  return scenes.map(({ text }, i) => {
    const found = keywords.find(([pattern]) => pattern.test(text));
    if (found) last = found[1];
    const item = catalog.find(([id]) => id === (ids ? ids[i] : last));
    if (!item) throw Error("Unknown shot");
    const [, model, move, focus] = item;
    const repeat = i > 0 && (!ids || ids[i] === ids[i - 1]);
    const close =
      !ids &&
      model === "lunar" &&
      /চাঁদ|moon/i.test(text) &&
      !/পৃথিবী|earth/i.test(text);
    return {
      model,
      move: repeat ? cycle[i % cycle.length] : move,
      focus: close ? "detail" : focus,
      zoom: close || focus === "detail" ? 130 : 100,
      emphasis:
        text
          .split(/\s+/)
          .find((word) => keywords.some(([re]) => re.test(word))) ?? "",
    };
  });
}
