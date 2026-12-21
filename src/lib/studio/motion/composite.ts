import type { Stage } from "./stage";
import { models, type Cut } from "./plan";
import { ease } from "./camera";
import { formats, type Format, type Theme } from "../render";
import { frameAt, wrap } from "../storyboard.mjs";

const palette = {
  orbit: ["#030b1c", "#174274", "#f5faff", "#80e3ff"],
  dawn: ["#ffefdb", "#ffd9a9", "#382629", "#a53a13"],
  pulse: ["#031e20", "#09524e", "#edfff9", "#84ffbd"],
};
const face = '"Noto Serif Bengali Variable","Noto Serif Variable",serif';
const font = (size: number, weight = 700) => weight + " " + size + "px " + face;
const bn = (i: number) => i.toLocaleString("bn").padStart(2, "০");
type Ctx = CanvasRenderingContext2D;

function layout(
  ctx: Ctx,
  text: string,
  width: number,
  height: number,
  weight: number,
) {
  for (let size = 66; ; size -= 2) {
    ctx.font = font(size, weight);
    const lines = wrap(text, (line) => ctx.measureText(line).width <= width);
    if (lines.length * size * 1.5 <= height || size <= 18)
      return { size, lines };
  }
}

function backdrop(
  ctx: Ctx,
  w: number,
  h: number,
  x: number,
  y: number,
  theme: Theme,
) {
  const [paper, glow, , accent] = palette[theme];
  const haze = ctx.createRadialGradient(x, y, 5, x, y, 620);
  haze.addColorStop(0, glow);
  haze.addColorStop(1, paper);
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.fillStyle = accent;
  if (theme === "orbit") {
    for (let i = 1; i <= 380; i++) {
      ctx.globalAlpha = 0.18 + (i % 11) * 0.048;
      const r = i % 9 === 0 ? 2.3 : 1.2;
      ctx.fillRect((i * i * 31.17) % w, (i * 417.21) % h, r, r);
    }
  } else if (theme === "pulse") {
    ctx.globalAlpha = 0.105;
    for (let i = 0; i < w; i += 40) ctx.fillRect(i, 0, 1, h);
    for (let i = 0; i < h; i += 40) ctx.fillRect(0, i, w, 1);
  }
  ctx.translate(x, y);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.21;
  ctx.beginPath();
  ctx.arc(0, 0, 276, 0, 2 * Math.PI);
  ctx.stroke();
  for (let i = 0; i < 120; i++) {
    ctx.fillRect(284, 0, i % 10 === 0 ? 14 : 5, i % 10 === 0 ? 2 : 1);
    ctx.rotate(Math.PI / 60);
  }
  ctx.restore();
}

export function compose(
  canvas: HTMLCanvasElement,
  stage: Stage,
  cuts: Cut[],
  theme: Theme,
  format: Format,
) {
  const [w, h] = formats[format];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const tall = h > w,
    x = tall ? 360 : 945,
    y = tall ? 390 : 356;
  const [, , ink, accent] = palette[theme];
  const width = tall ? 606 : 545;
  const weight = theme === "pulse" ? 800 : 700;
  const captions = cuts.map((shot) =>
    layout(ctx, shot.text, width, tall ? 370 : 395, weight),
  );
  const background = document.createElement("canvas");
  background.width = w;
  background.height = h;
  backdrop(background.getContext("2d")!, w, h, x, y, theme);
  const duration = cuts.reduce((sum, c) => sum + c.seconds, 0);
  return (time: number) => {
    const { index, progress } = frameAt(cuts, time);
    const shot = cuts[index];
    const { size, lines } = captions[index];
    const t = progress * shot.seconds;
    ctx.drawImage(background, 0, 0);
    ctx.save();
    const reveal = index === 0 ? 1 : ease(t / 0.38);
    const exit =
      index === cuts.length - 1 ? 1 : ease((shot.seconds - t) / 0.28);
    ctx.globalAlpha = (0.35 + 0.65 * reveal) * (0.42 + 0.58 * exit);
    const image = stage.draw(shot, theme, time, progress, tall);
    const side = tall ? 720 : 670;
    ctx.drawImage(image, x - side / 2, y - side / 2, side, side);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = ink;
    ctx.font = font(31, 800);
    ctx.fillText("কক্ষপথ", 56, 75);
    ctx.textAlign = "right";
    ctx.fillStyle = accent;
    ctx.font = font(22, 600);
    ctx.fillText(bn(index + 1) + "   /   " + bn(cuts.length), w - 56, 74);
    ctx.restore();
    const top = (tall ? 943 : 370) - lines.length * size * 0.75;
    const anchor = tall ? w / 2 : 56;
    ctx.save();
    ctx.textAlign = tall ? "center" : "left";
    ctx.fillStyle = accent;
    ctx.font = font(25, 600);
    const names = models[shot.model];
    const label =
      shot.focus === "wide"
        ? names[0]
        : shot.focus === "main" || (shot.focus === "shift" && progress < 0.5)
          ? names[1]
          : names[2];
    ctx.fillText(label, anchor, top - 19);
    ctx.font = font(size, weight);
    for (const [i, line] of lines.entries()) {
      const appear = index === 0 ? 1 : ease((t - 0.065 * i) / 0.34);
      ctx.globalAlpha = (0.18 + 0.82 * appear) * (0.3 + 0.7 * exit);
      const baseline = top + size * (1.06 + i * 1.5) + 18 * (1 - appear);
      ctx.fillStyle = ink;
      ctx.fillText(line, anchor, baseline, width);
      if (!shot.emphasis) continue;
      const start = line.indexOf(shot.emphasis);
      if (start < 0) continue;
      const left =
        anchor -
        (tall ? ctx.measureText(line).width / 2 : 0) +
        ctx.measureText(line.slice(0, start)).width;
      ctx.save();
      ctx.textAlign = "left";
      ctx.fillStyle = accent;
      ctx.fillText(shot.emphasis, left, baseline);
      ctx.restore();
    }
    ctx.restore();
    const total = w - 112,
      gap = 6;
    let cursor = 56,
      begin = 0;
    for (const cut of cuts) {
      const length =
        ((total - gap * (cuts.length - 1)) * cut.seconds) / duration;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(cursor, h - 55, length, 4);
      ctx.globalAlpha = 1;
      ctx.fillRect(
        cursor,
        h - 55,
        length * Math.min(1, Math.max(0, (time - begin) / cut.seconds)),
        4,
      );
      begin += cut.seconds;
      cursor += length + gap;
    }
  };
}
