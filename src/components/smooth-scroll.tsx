"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    const scroll = new Lenis({
      autoRaf: true,
      lerp: 0.105,
      anchors: true,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
      prevent: (node) =>
        node.tagName === "TEXTAREA" || node.tagName === "SELECT",
    });
    // Radix locks the document while a dialog is open. Stop wheel inertia too.
    const sync = () => {
      if (document.body.hasAttribute("data-scroll-locked")) scroll.stop();
      else scroll.start();
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-scroll-locked"],
    });
    sync();
    return () => {
      observer.disconnect();
      scroll.destroy();
    };
  }, []);
  return null;
}
