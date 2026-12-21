"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Cpu, Globe2, Grid2X2, Orbit, Pin } from "lucide-react";
import { BrowseButton } from "@/components/browse-button";
import Link from "next/link";
import { useReading, path, image } from "./use-reading";
import { ArticleGrid } from "./magazine";
import { Footer } from "./site-nav";
import { Cover } from "./cover";
import { VideoCarousel } from "./video-carousel";
import { StudioPromo, SocialLinks } from "./studio-promo";
import { Button } from "./ui/button";
import { ViewCount } from "./view-count";
import { videoList, type Clip } from "@/lib/videos";
import type { Story } from "@/lib/content";
import { dailyId, dhakaDate } from "@/lib/daily.mjs";
import styles from "./landing.module.css";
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
  const latest = items
    .filter((s) => category === "সব" || s.category === category)
    .slice(0, 6);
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
                  সূত্র · {current.source}{" "}
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="inline"
                  />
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
          <ArticleGrid items={latest} />
          {latest.length > 0 && (
            <div className="browse">
              <BrowseButton
                href={
                  category === "সব"
                    ? "/blog"
                    : "/blog?category=" + encodeURIComponent(category)
                }
                prominent
              >
                সব লেখা দেখুন
              </BrowseButton>
            </div>
          )}
        </section>
        <StudioPromo />
        {children}
        <SocialLinks />
      </main>
      <Footer />
      {notice}
    </>
  );
}
