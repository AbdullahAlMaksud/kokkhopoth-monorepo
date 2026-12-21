"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, Play } from "lucide-react";
import { FloatingHeader } from "./floating-header";
import { BannerLabel, BannerActions } from "./banner";
import { VideoThumbnail } from "./video-thumbnail";
import type { Clip } from "@/lib/videos";
import styles from "./cover.module.css";

export function Cover({ clip }: { clip?: Clip }) {
  const cover = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);

  const [active, setActive] = useState("#today");
  useEffect(() => {
    const root = cover.current!;
    const nav = bar.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const video = document.getElementById("videos")!;
    const blog = document.getElementById("blog")!;
    const studio = document.getElementById("studio")!;
    let frame = 0;
    let previous = "";
    function update() {
      frame = 0;
      const height = root.offsetHeight;
      const y = Math.max(0, window.scrollY);
      const progress = Math.min(y / height, 1);
      const section =
        studio.getBoundingClientRect().top <= window.innerHeight * 0.5
          ? "#studio"
          : blog.getBoundingClientRect().top <= 150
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
      <FloatingHeader bar={bar} active={active} />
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
          <BannerLabel>বিজ্ঞান ও প্রযুক্তি</BannerLabel>
          <h1>
            বিজ্ঞানের গল্প,
            <br />
            <em>বাংলায়।</em>
          </h1>
          <p>
            মহাকাশ থেকে সমুদ্রের গভীরতা, চেনা পৃথিবীর অচেনা সব গল্প দেখুন আর পড়ুন
            কক্ষপথে।
          </p>
          <BannerActions>
            <a href="#videos">
              <Play size={18} fill="currentColor" />
              ভিডিও দেখুন
            </a>
            <a href="#blog">
              <BookOpen size={20} />
              লেখা পড়ুন
            </a>
          </BannerActions>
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
                <VideoThumbnail clip={clip} variant="compact" />{" "}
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
