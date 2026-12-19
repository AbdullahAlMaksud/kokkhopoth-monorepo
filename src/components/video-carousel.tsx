"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

import Link from "next/link";
import { VideoCard } from "./video";
import type { Clip } from "@/lib/videos";

export function VideoCarousel({ clips }: { clips: Clip[] }) {
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return (
    <section
      id="videos"
      className="block cinema"
      aria-labelledby="video-heading"
      aria-roledescription="ক্যারোসেল"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") api?.scrollNext();
        else if (e.key === "ArrowLeft") api?.scrollPrev();
        else return;
        e.preventDefault();
      }}
    >
      <div className="section-head">
        <h2 id="video-heading">ভিডিও</h2>
        <div className="video-controls">
          <Link className="more" href="/videos">
            সব ভিডিও
          </Link>
          <span aria-live="polite" aria-atomic="true">
            {(index + 1).toLocaleString("bn")} /{" "}
            {clips.length.toLocaleString("bn")}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="আগের ভিডিও"
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="পরের ভিডিও"
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div ref={viewport} className="video-window">
        <div className="video-strip">
          {clips.map((clip) => (
            <div className="video-slide" key={clip.url}>
              <VideoCard clip={clip} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
