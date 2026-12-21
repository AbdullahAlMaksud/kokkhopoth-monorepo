"use client";
import { ViewCount } from "./view-count";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Bookmark,
  ArrowUpRight,
  Cpu,
  Globe2,
  Grid2X2,
  Orbit,
  Pin,
  Play,
  Share2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Footer } from "./site-nav";
import { VideoCarousel } from "./video-carousel";
import { Player } from "./video";
import { Cover } from "./cover";
import styles from "./landing.module.css";
import { facebook, youtube } from "@/lib/channel.mjs";
import { videoList, type Clip } from "@/lib/videos";
import type { Story } from "@/lib/content";
import { dailyId, dhakaDate } from "@/lib/daily.mjs";
const path = (s: Story) => "/blog/" + s.id;
const image = (id: string) => "/images/" + id + ".webp";
const formatDate = new Intl.DateTimeFormat("bn-BD", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});
const icons: Record<string, typeof Orbit> = {
  মহাকাশ: Orbit,
  প্রযুক্তি: Cpu,
  পৃথিবী: Globe2,
};
function useReading(home = false) {
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [message, tell] = useState("");
  useEffect(() => {
    function sync() {
      try {
        const data = JSON.parse(localStorage.getItem("kp-saved") || "[]");
        if (Array.isArray(data)) setSaved(data);
      } catch {}
    }
    sync();
    setLoaded(true);
    window.addEventListener("storage", sync);
    window.addEventListener("kp-saved", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("kp-saved", sync);
    };
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => tell(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);
  function save(s: Story) {
    const added = !saved.includes(s.id);
    const next = added ? [...saved, s.id] : saved.filter((id) => id !== s.id);
    try {
      localStorage.setItem("kp-saved", JSON.stringify(next));
      window.dispatchEvent(new Event("kp-saved"));
      tell(added ? "লেখা সংরক্ষণ করা হয়েছে" : "তালিকা থেকে সরানো হয়েছে");
    } catch {
      tell("এই ব্রাউজারে সংরক্ষণ করা যাচ্ছে না");
    }
  }
  async function share(s: Story) {
    const url = location.origin + path(s);
    try {
      if (navigator.share) await navigator.share({ url, title: s.title });
      else {
        await navigator.clipboard.writeText(url);
        tell("লিংক কপি হয়েছে");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        window.prompt("লিংক কপি করুন", url);
    }
  }
  const bookmark = (s: Story) => (
    <Button
      variant="ghost"
      className="round"
      onClick={() => save(s)}
      aria-pressed={saved.includes(s.id)}
      aria-label={"সংরক্ষণ · " + s.title}
    >
      <Bookmark fill={saved.includes(s.id) ? "currentColor" : "none"} />
    </Button>
  );
  const actions = (s: Story) => (
    <div className="actions">
      {home ? (
        <Button asChild className="read">
          <Link href={path(s)}>
            <BookOpen />
            পুরো লেখা পড়ুন
          </Link>
        </Button>
      ) : (
        <span>কক্ষপথ ডেস্ক</span>
      )}
      {bookmark(s)}
      <Button
        className="round"
        variant="ghost"
        onClick={() => share(s)}
        aria-label="শেয়ার করুন"
      >
        <Share2 />
      </Button>
    </div>
  );
  const notice = (
    <div role="status" className="notice">
      {message}
    </div>
  );
  return { saved, loaded, bookmark, actions, notice };
}

export function ArticleGrid({
  items,
  savedOnly = false,
}: {
  items: Story[];
  savedOnly?: boolean;
}) {
  const { saved, loaded, bookmark, notice } = useReading();
  if (savedOnly && !loaded) return <p>তালিকা খুলছে…</p>;
  const rows = savedOnly ? items.filter((s) => saved.includes(s.id)) : items;
  if (!rows.length)
    return (
      <div className="empty">
        <p>
          {savedOnly
            ? "এখনও কোনো লেখা সংরক্ষণ করেননি।"
            : "কোনো লেখা পাওয়া যায়নি।"}
        </p>
        <Link className="more" href="/blog">
          সব লেখা দেখুন →
        </Link>
        {notice}
      </div>
    );
  return (
    <>
      <div className="articles">
        {rows.map((s) => (
          <article className="post" key={s.id}>
            <Link href={path(s)}>
              <img src={image(s.image)} loading="lazy" alt="" />
              <div>
                <small>{s.category}</small>
                <h3>{s.title}</h3>
                <p>{s.paragraphs[0]}</p>
              </div>
            </Link>
            {bookmark(s)}
          </article>
        ))}
      </div>
      {notice}
    </>
  );
}
export function Daily({
  children,
  channel,
  items,
  calendar,
  initial,
}: {
  items: Story[];
  channel: Clip[];
  calendar: Record<string, string>;
  initial: string;
  children?: React.ReactNode;
}) {
  const { actions, notice } = useReading(true);
  const [day, setDay] = useState(dhakaDate(new Date(initial)));
  const [category, filter] = useState("সব");
  useEffect(() => {
    const change = () => setDay(dhakaDate());
    change();
    const timer = setInterval(change, 30000);
    document.addEventListener("visibilitychange", change);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", change);
    };
  }, []);
  const selected = dailyId(
    items.map((s) => s.id),
    calendar,
    day,
  );
  const current = items.find((s) => s.id === selected);
  const clips = channel.length ? channel : videoList(items);
  return (
    <>
      <main className={styles.home}>
        <ViewCount target="home" hidden />
        <Cover clip={clips[0]} />
        <VideoCarousel clips={clips.slice(0, 12)} />
        <section id="blog" className={styles.writing}>
          {current && (
            <article className={styles.feature}>
              <Link href={path(current)}>
                <img src={image(current.image)} loading="lazy" alt="" />
              </Link>
              <div>
                <div className={styles.meta}>
                  <Pin fill="currentColor" size={16} />
                  আজকের নির্বাচিত লেখা{" "}
                  <time dateTime={day}>{formatDate.format(new Date(day))}</time>
                </div>
                <h2>
                  <Link href={path(current)}>{current.title}</Link>
                </h2>
                <p>{current.paragraphs[0]}</p>
                {actions(current)}
                <a
                  href={current.url}
                  className={styles.source}
                  target="_blank"
                  rel="noopener"
                >
                  সূত্র · {current.source} ↗
                </a>
              </div>
            </article>
          )}
          <div className="section-head">
            <h2>সর্বশেষ লেখা</h2>
            <div className="filters">
              {["সব", ...new Set(items.map((s) => s.category))].map((name) => {
                const Icon = icons[name] || Grid2X2;
                return (
                  <Button
                    key={name}
                    variant="outline"
                    aria-pressed={category === name}
                    onClick={() => filter(name)}
                  >
                    <Icon />
                    {name}
                  </Button>
                );
              })}
            </div>
          </div>
          <ArticleGrid
            items={items
              .filter((s) => category === "সব" || s.category === category)
              .slice(0, 6)}
          />
          <div className="browse">
            <Link
              className="more"
              href={
                category === "সব"
                  ? "/blog"
                  : "/blog?category=" + encodeURIComponent(category)
              }
            >
              সব লেখা দেখুন →
            </Link>
          </div>
        </section>
        <section className={styles.ad} id="studio">
          <div>
            <div className={styles.kicker}>
              <span />
              কক্ষপথ স্টুডিও
            </div>
            <h2>এমন ভিডিও বানাতে চান?</h2>
            <p>
              আপনার গল্পটা আমাদের জানান। স্ক্রিপ্ট থেকে অ্যানিমেশন, আপনার জন্য ভিডিও
              তৈরি করবে কক্ষপথ।
            </p>
            <div className={styles.ctas}>
              <a href={facebook} target="_blank" rel="noopener">
                ফেসবুকে যোগাযোগ করুন <ArrowUpRight size={18} />
              </a>
              <Link href="/studio-demo">
                নিজে বানিয়ে দেখুন <Play size={16} />
              </Link>
            </div>
          </div>
        </section>
        {children}
        <div className={styles.social}>
          <a href={youtube} target="_blank" rel="noopener">
            YouTube <ArrowUpRight size={16} />
          </a>
          <a href={facebook} target="_blank" rel="noopener">
            Facebook <ArrowUpRight size={16} />
          </a>
        </div>
      </main>
      <Footer />
      {notice}
    </>
  );
}
export function Reader({ story: s }: { story: Story }) {
  const { actions, notice } = useReading();
  return (
    <>
      <main className="reading">
        <small>{s.category}</small>
        <h1>{s.title}</h1>
        <ViewCount target={"blog/" + s.id} />
        {actions(s)}
        <img src={image(s.image)} alt="" />
        {s.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {s.video && <Player url={s.video} title={s.title} />}
        <a className="citation" target="_blank" rel="noopener" href={s.url}>
          মূল সূত্র · {s.source}
        </a>
        <Button asChild className="read">
          <Link href="/blog">আরও লেখা পড়ুন</Link>
        </Button>
      </main>
      {notice}
    </>
  );
}
