import { useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Menu, Search, X } from "lucide-react";
import { facebook } from "@/lib/channel.mjs";
import { Brand, mainLinks } from "./site-nav";
import { Button } from "./ui/button";
import styles from "./floating-header.module.css";
export function FloatingHeader({
  bar,
}: {
  bar: RefObject<HTMLElement | null>;
}) {
  const [open, setOpen] = useState(false);
  return (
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
        {mainLinks.map(([url, label]) => (
          <Link
            key={url}
            href={url}
            aria-current={url === "/" ? "page" : undefined}
            onClick={() => {
              setOpen(false);
              if (url === "/") window.scrollTo({ top: 0 });
            }}
          >
            {label}
          </Link>
        ))}
        <Link
          href="/saved"
          onClick={() => setOpen(false)}
          className={styles.mobileSaved}
        >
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
        <Button asChild variant="secondary">
          <a
            href={facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ফেসবুকে শর্ট ভিডিও অর্ডার করুন"
            className={styles.hire}
            onClick={() => setOpen(false)}
          >
            অর্ডার করুন <ArrowUpRight />
          </a>
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="hover:text-white"
          aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          aria-controls="cover-menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </header>
  );
}
