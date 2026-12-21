import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { footage, type Clip } from "@/lib/studio/footage";
import { type Format, type Theme, formats, themes } from "@/lib/studio/render";
import { subtitles } from "./captions.mjs";

const media = join(process.cwd(), "media");
const ffmpeg = join(
  process.cwd(),
  "node_modules/@ffmpeg-installer/linux-x64/ffmpeg",
);
const run = promisify(execFile);
type Shot = { text: string; seconds: number; clip: Clip };
export async function encode(
  scenes: Shot[],
  format: Format,
  theme: Theme,
  signal: AbortSignal,
) {
  const dir = await mkdtemp(join(tmpdir(), "kp-edit-"));
  try {
    const [width, height] = formats[format];
    const portrait = height > width;
    const captions = scenes.map((s) => ({
      ...s,
      credit: footage[s.clip].credit,
    }));
    await writeFile(
      join(dir, "titles.ass"),
      subtitles(captions, width, height, theme),
    );
    const input = scenes.flatMap(({ clip, seconds }) => [
      "-threads",
      "1",
      "-t",
      String(seconds),
      "-i",
      join(media, "footage", clip + ".mp4"),
    ]);
    const concat =
      scenes.map((_, index) => "[" + index + ":v]").join("") +
      "concat=n=" +
      scenes.length +
      ":v=1:a=0";
    const filters = [
      concat,
      {
        orbit: "null",
        dawn: "colorbalance=rs=0.12:bs=-0.08:rm=0.07",
        pulse: "hue=s=0.4,colorbalance=gs=0.09:gm=0.12",
      }[theme],
      "scale=" + (portrait ? 668 : 504) + ":-2",
      "pad=" +
        width +
        ":" +
        height +
        ":(ow-iw)/2:" +
        (portrait ? 164 : 65) +
        ":color=" +
        (theme === "dawn"
          ? "0x251510"
          : themes[theme].paper.replace("#", "0x")),
      "ass=titles.ass:fontsdir=" + join(media, "fonts") + ":shaping=complex",
    ];
    await run(
      ffmpeg,
      [
        "-nostdin",
        "-loglevel",
        "error",
        ...input,
        "-filter_complex_threads",
        "2",
        "-filter_complex",
        filters.join(","),
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-threads",
        "2",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "22",
        "-movflags",
        "+faststart",
        "film.mp4",
      ],
      { cwd: dir, signal, timeout: 140000 },
    );
    return await readFile(join(dir, "film.mp4"));
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
}
