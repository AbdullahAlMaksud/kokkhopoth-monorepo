// Keep Bengali conjuncts and combining marks together, even in long unbroken words.
const segmenter = new Intl.Segmenter("bn", { granularity: "grapheme" });

/** @param {string} text */
export function graphemes(text) {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

/**
 * @param {string} text
 * @param {(line: string) => boolean} fits
 */
export function wrap(text, fits) {
  const lines = [];
  let line = "";
  for (const word of text.trim().split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (fits(next)) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const glyph of graphemes(word)) {
      if (line && !fits(line + glyph)) {
        lines.push(line);
        line = "";
      }
      line += glyph;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** @param {string} script */
export function storyboard(script) {
  return script
    .split(/\r?\n|(?<=[।!?])\s+|(?<=\.)\s+/u)
    .flatMap((sentence) =>
      wrap(sentence, (line) => graphemes(line).length <= 64),
    )
    .map((text) => ({
      text,
      seconds: Math.max(4, Math.ceil(graphemes(text).length / 9)),
    }));
}

/** @param {{text:string,seconds:number}[]} scenes @param {number} time */
export function frameAt(scenes, time) {
  for (const [index, scene] of scenes.entries()) {
    if (time < scene.seconds || index === scenes.length - 1)
      return {
        index,
        text: scene.text,
        progress: Math.min(1, Math.max(0, time / scene.seconds)),
      };
    time -= scene.seconds;
  }
  throw new Error("Cannot render a blank script");
}
