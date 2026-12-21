import { Boxes, Layers } from "lucide-react";
import { themes, formats, type Theme, type Format } from "@/lib/studio/render";
import styles from "./studio.module.css";

type Props = {
  motion: boolean;
  toggle: (v: boolean) => void;
  format: Format;
  setFormat: (f: Format) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
};
const looks = { orbit: "সিনেমাটিক", dawn: "ক্লে", pulse: "ব্লুপ্রিন্ট" };
export function VisualSettings({
  motion,
  toggle,
  theme,
  setTheme,
  format,
  setFormat,
}: Props) {
  return (
    <>
      <fieldset>
        <legend>অ্যানিমেশন</legend>
        <div className={styles.choices}>
          <button aria-pressed={motion} onClick={() => toggle(true)}>
            <Boxes size={17} /> ৩ডি দৃশ্য
          </button>
          <button aria-pressed={!motion} onClick={() => toggle(false)}>
            <Layers size={17} /> ২ডি গ্রাফিক্স
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>ভিজ্যুয়াল স্টাইল</legend>
        <div className={styles.choices}>
          {(Object.keys(themes) as Theme[]).map((key) => (
            <button
              key={key}
              aria-pressed={theme === key}
              onClick={() => setTheme(key)}
            >
              <span className={styles[key]} />
              {motion ? looks[key] : themes[key].name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>ফরম্যাট</legend>
        <div className={styles.choices}>
          {(Object.keys(formats) as Format[]).map((key) => (
            <button
              key={key}
              aria-pressed={format === key}
              onClick={() => setFormat(key)}
            >
              {key} · {key === "৯:১৬" ? "রিলস" : "ল্যান্ডস্কেপ"}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );
}
