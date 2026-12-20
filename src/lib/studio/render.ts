import { frameAt, storyboard, wrap } from "./storyboard.mjs";

export const themes = {
  orbit: {
    name: "মহাকাশ",
    paper: "#08152d",
    ink: "#fffaf3",
    accent: "#7ae1fc",
  },
  dawn: { name: "ভোর", paper: "#fff1d2", ink: "#382428", accent: "#a63528" },
  pulse: { name: "তরঙ্গ", paper: "#101c1b", ink: "#ecfff3", accent: "#aeed70" },
};
export type Theme = keyof typeof themes;
export const formats = { "৯:১৬": [720, 1280], "১৬:৯": [1280, 720] } as const;
export type Format = keyof typeof formats;
export type Scenes = ReturnType<typeof storyboard>;
type Context = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const font = '"Noto Serif Bengali Variable", "Noto Serif Variable", serif';

function disc(
  ctx: Context,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

function planet(ctx: Context, t: number) {
  ctx.save();
  ctx.rotate(-0.36);
  const light = ctx.createRadialGradient(-63, -86, 5, 0, 0, 163);
  light.addColorStop(0, "#ecfeff");
  light.addColorStop(0.38, "#78cee7");
  light.addColorStop(0.76, "#23669f");
  light.addColorStop(1, "#0b2040");
  ctx.shadowColor = "#61aaff77";
  ctx.shadowBlur = 50;
  disc(ctx, 0, 0, 148, light);
  ctx.shadowBlur = 0;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 202 + i * 6, 49 + i * 2, 0, -0.82, Math.PI + 0.82);
    ctx.strokeStyle = i === 3 ? "#ffe6ae" : "#c2eafa77";
    ctx.lineWidth = i === 3 ? 5 : 2;
    ctx.stroke();
  }
  const angle = t * 0.42 + 0.4;
  const x = Math.cos(angle) * 268,
    y = Math.sin(angle) * 84;
  if (y > 0 || Math.hypot(x, y) > 161) disc(ctx, x, y, 13, "#ffda94");
  ctx.restore();
}

function artwork(ctx: Context, theme: Theme, w: number, h: number, t: number) {
  const portrait = h > w;
  const { paper, accent } = themes[theme];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  if (theme === "orbit") {
    for (let i = 1; i <= 130; i++) {
      ctx.globalAlpha = 0.4 + 0.35 * Math.sin(i + 2 * t);
      disc(
        ctx,
        (i * i * 73.17) % w,
        (i * 311.75) % h,
        i % 3 === 0 ? 1.8 : 1,
        "#fff",
      );
    }
    ctx.globalAlpha = 1;
  }
  ctx.translate(portrait ? w / 2 : w * 0.76, portrait ? h * 0.29 : h / 2);
  if (theme === "orbit") planet(ctx, t);
  else if (theme === "dawn") {
    disc(ctx, 0, -35 + 10 * Math.cos(t * 0.6), 152, "#f87845");
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#fdb364", "#e77c46", "#bf5034", "#6f3132"][i];
      ctx.beginPath();
      const edge = portrait ? w / 2 : w * 0.76;
      for (let x = -edge; x <= edge + 4; x += 4) {
        const y =
          50 +
          i * 47 +
          35 * Math.sin(x / 95 + t * 0.5 + i * 1.6) +
          14 * Math.cos(x / 44 + i);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(edge, h);
      ctx.lineTo(-edge, h);
      ctx.fill();
    }
    if (!portrait) {
      const haze = ctx.createLinearGradient(-w * 0.34, 0, -w * 0.1, 0);
      haze.addColorStop(0, paper);
      haze.addColorStop(1, paper + "00");
      ctx.fillStyle = haze;
      ctx.fillRect(-w * 0.76, -h / 2, w, h);
    }
  } else {
    for (let i = 0; i < 38; i++) {
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        88 + i * 4.4,
        48 + i * 1.7,
        i * 0.066 + t * 0.35,
        0,
        tau,
      );
      ctx.strokeStyle = i % 6 === 0 ? "#ffda87" : accent;
      ctx.globalAlpha = 0.35 + (0.45 * (1 + Math.cos(i * 0.4 - t * 2))) / 2;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Prepare text and measure it once. Both the player and recorder use this clock.
export function renderer(
  canvas: HTMLCanvasElement,
  scenes: Scenes,
  theme: Theme,
  format: Format,
) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas unavailable");
  const [w, h] = formats[format];
  canvas.width = w;
  canvas.height = h;
  const portrait = h > w;
  const { accent, ink } = themes[theme];
  const onDark = theme === "dawn" && portrait;
  const margin = 56;
  const textWidth = portrait ? w - margin * 2 : w * 0.48;
  const layouts = scenes.map(({ text }) => {
    for (let size = 64; ; size -= 2) {
      ctx.font = "700 " + size + "px " + font;
      const lines = wrap(
        text,
        (line) => ctx.measureText(line).width <= textWidth,
      );
      if (lines.length * size * 1.52 <= (portrait ? 456 : 420) || size <= 20)
        return { lines, size };
    }
  });
  const duration = scenes.reduce((n, s) => n + s.seconds, 0);
  return (time: number) => {
    const { index, progress } = frameAt(scenes, time);
    const { lines, size } = layouts[index];
    artwork(ctx, theme, w, h, time);
    ctx.fillStyle = ink;
    ctx.font = "700 29px " + font;
    ctx.fillText("কক্ষপথ", margin, 76);
    ctx.textAlign = "right";
    ctx.fillStyle = accent;
    ctx.font = "600 23px " + font;
    ctx.fillText(
      (index + 1).toLocaleString("bn") +
        " / " +
        scenes.length.toLocaleString("bn"),
      w - margin,
      76,
    );
    ctx.textAlign = "left";
    const center = portrait ? h * 0.696 : h / 2;
    const start = center - (lines.length - 1) * size * 0.76 + size * 0.29;
    ctx.save();
    ctx.globalAlpha = index === 0 ? 1 : 0.5 + 0.5 * Math.min(1, progress * 10);
    ctx.translate(
      0,
      index === 0 ? 0 : 20 * Math.pow(1 - Math.min(1, progress * 6), 3),
    );
    ctx.fillStyle = onDark ? "#ffcc91" : accent;
    ctx.fillRect(margin, start - size * 1.4, 74, 6);
    ctx.fillStyle = onDark ? "#fff8e9" : ink;
    ctx.font = "700 " + size + "px " + font;
    lines.forEach((line, i) =>
      ctx.fillText(line, margin, start + i * size * 1.52, textWidth),
    );
    ctx.restore();
    ctx.fillStyle = onDark ? "#ffcc91" : accent;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(margin, h - 66, w - 2 * margin, 5);
    ctx.globalAlpha = 1;
    ctx.fillRect(margin, h - 66, ((w - 2 * margin) * time) / duration, 5);
  };
}
