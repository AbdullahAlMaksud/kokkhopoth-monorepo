"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Menu,
  Play,
  Search,
  X,
} from "lucide-react";
import { Brand } from "./site-nav";
import type { Clip } from "@/lib/videos";
import styles from "./landing.module.css";

const links = [
  ["#today", "প্রচ্ছদ"],
  ["#videos", "ভিডিও"],
  ["#blog", "লেখা"],
  ["/products", "পণ্য"],
] as const;

export function Cover({ clip }: { clip?: Clip }) {
  const cover = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#today");
  useEffect(() => {
    const root = cover.current!;
    const nav = bar.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const video = document.getElementById("videos")!;
    const blog = document.getElementById("blog")!;
    let frame = 0;
    let previous = "";
    function update() {
      frame = 0;
      const height = root.offsetHeight;
      const y = Math.max(0, window.scrollY);
      const progress = Math.min(y / height, 1);
      const section =
        blog.getBoundingClientRect().top <= 150
          ? "#blog"
          : progress >= 0.8
            ? "#videos"
            : "#today";
      if (section !== previous) {
        previous = section;
        setActive(section);
      }
      nav.dataset.scrolled = String(y > 40);
      root.style.setProperty(
        "--shift",
        media.matches ? "0px" : Math.round(progress * height * 0.36) + "px",
      );
      video.style.setProperty(
        "--reveal",
        media.matches
          ? "0px"
          : Math.round((progress - 1) * height * 0.78) + "px",
      );
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    media.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      media.removeEventListener("change", request);
    };
  }, []);
  return (
    <>
      <header
        ref={bar}
        className={styles.bar}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <Brand />
        <nav
          id="cover-menu"
          className={styles.links}
          data-open={open}
          aria-label="প্রধান মেনু"
        >
          {links.map(([url, label]) => (
            <Link
              key={url}
              href={url}
              aria-current={active === url ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link href="/saved" className={styles.mobileSaved}>
            সংরক্ষিত লেখা
          </Link>
        </nav>
        <div className={styles.tools}>
          <Link href="/search" aria-label="লেখা খুঁজুন">
            <Search />
          </Link>
          <Link href="/saved" aria-label="সংরক্ষিত লেখা">
            <Bookmark />
          </Link>
          <a
            href="#studio"
            className={styles.hire}
            onClick={() => setOpen(false)}
          >
            ভিডিও বানান <ArrowUpRight />
          </a>
          <button
            aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-controls="cover-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <section className={styles.cover} ref={cover} id="today">
        <div className={styles.backdrop}>
          <img
            src="/images/expedition.webp"
            alt=""
            fetchPriority="high"
            width="1672"
            height="941"
          />
          <div className={styles.dust} />
        </div>
        <div className={styles.intro}>
          <div className={styles.kicker}>
            <span />
            বিজ্ঞান ও প্রযুক্তি
          </div>
          <h1>
            বিজ্ঞানের গল্প,
            <br />
            <em>বাংলায়।</em>
          </h1>
          <p>
            মহাকাশ থেকে সমুদ্রের গভীরতা, চেনা পৃথিবীর অচেনা সব গল্প দেখুন আর পড়ুন
            কক্ষপথে।
          </p>
          <div className={styles.ctas}>
            <a href="#videos">
              <Play size={18} fill="currentColor" />
              ভিডিও দেখুন
            </a>
            <a href="#blog">
              <BookOpen size={20} />
              লেখা পড়ুন
            </a>
          </div>
        </div>
        <div className={styles.bottom}>
          <a className={styles.scroll} href="#videos">
            <span>
              <ArrowDown size={19} />
            </span>
            স্ক্রল করুন
          </a>
          {clip && (
            <Link className={styles.highlight} href={"/videos/" + clip.id}>
              <span className={styles.thumb}>
                <img
                  src={
                    clip.youtubeId
                      ? "https://i.ytimg.com/vi/" +
                        clip.youtubeId +
                        "/frame0.jpg"
                      : "/images/" + clip.image + ".webp"
                  }
                  alt=""
                />
                <Play fill="white" size={16} />
              </span>
              <span>
                <small>নির্বাচিত ভিডিও</small>
                <strong>{clip.title}</strong>
              </span>
              <ArrowUpRight size={20} />
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
