"use client";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";
import { youtube } from "@/lib/channel.mjs";
import type { Clip } from "@/lib/videos";
import styles from "./landing.module.css";

export function VideoCarousel({ clips }: { clips: Clip[] }) {
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  return (
    <section
      id="videos"
      className={styles.cinema}
      aria-labelledby="video-heading"
    >
      <div className={styles.reel}>
        <div className={styles.head}>
          <div>
            <a
              className={styles.channel}
              href={youtube}
              target="_blank"
              rel="noopener"
            >
              <span>
                <Play fill="currentColor" size={12} />
              </span>
              কক্ষপথ ইউটিউব <ArrowUpRight size={16} />
            </a>
            <h2 id="video-heading">
              {clips[0]?.youtubeId ? "চ্যানেলের ভিডিও" : "নির্বাচিত ভিডিও"}
            </h2>
          </div>
          <div className={styles.controls}>
            <Link href="/videos">
              সব ভিডিও <ArrowUpRight size={18} />
            </Link>
            <button aria-label="আগের ভিডিও" onClick={() => api?.scrollPrev()}>
              <ArrowLeft size={20} />
            </button>
            <button aria-label="পরের ভিডিও" onClick={() => api?.scrollNext()}>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
        <div
          className={styles.window}
          ref={viewport}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") api?.scrollPrev();
            else if (e.key === "ArrowRight") api?.scrollNext();
            else return;
            e.preventDefault();
          }}
        >
          <div className={styles.strip}>
            {clips.map((clip) => (
              <div className={styles.slide} key={clip.id}>
                <Link href={"/videos/" + clip.id} draggable={false}>
                  <img
                    loading="lazy"
                    draggable={false}
                    alt=""
                    src={
                      clip.youtubeId
                        ? "https://i.ytimg.com/vi/" +
                          clip.youtubeId +
                          "/oardefault.jpg"
                        : "/images/" + clip.image + ".webp"
                    }
                    onError={(e) => {
                      if (
                        clip.youtubeId &&
                        e.currentTarget.src.endsWith("oardefault.jpg")
                      )
                        e.currentTarget.src =
                          "https://i.ytimg.com/vi/" +
                          clip.youtubeId +
                          "/hqdefault.jpg";
                    }}
                  />
                  <span>
                    <Play fill="white" size={17} />
                  </span>
                  <h3>{clip.title}</h3>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
