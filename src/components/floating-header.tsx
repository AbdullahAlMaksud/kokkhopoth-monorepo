import { useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Menu, Search, X } from "lucide-react";
import { facebook } from "@/lib/channel.mjs";
import { Brand } from "./site-nav";
import styles from "./floating-header.module.css";
const links = [
  ["#today", "প্রচ্ছদ"],
  ["#videos", "ভিডিও"],
  ["#blog", "লেখা"],
  ["#studio", "ভিডিও সেবা"],
] as const;

export function FloatingHeader({
  bar,
  active,
}: {
  bar: RefObject<HTMLElement | null>;
  active: string;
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
          href={facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="ফেসবুকে শর্ট ভিডিও অর্ডার করুন"
          className={styles.hire}
          onClick={() => setOpen(false)}
        >
          অর্ডার করুন <ArrowUpRight />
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
  );
}
