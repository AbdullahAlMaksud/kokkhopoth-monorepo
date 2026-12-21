"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bookmark,
  CirclePlay,
  Newspaper,
  Search,
  Clapperboard,
} from "lucide-react";
import { Button } from "./ui/button";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <img src="/logo.png" alt="" width="44" height="44" />
      কক্ষপথ
    </Link>
  );
}
export function Header() {
  const pathname = usePathname();
  return (
    <header className="mast">
      <Brand />
      <nav aria-label="প্রধান মেনু">
        {(
          [
            ["/", "প্রচ্ছদ", Newspaper],
            ["/videos", "ভিডিও", CirclePlay],
            ["/blog", "লেখা", BookOpen],
            ["/#studio", "ভিডিও সেবা", Clapperboard],
          ] as const
        ).map(([href, name, Icon]) => (
          <Link
            key={href}
            href={href}
            aria-current={
              pathname === href
                ? "page"
                : pathname?.startsWith(href + "/")
                  ? "location"
                  : undefined
            }
          >
            <Icon />
            {name}
          </Link>
        ))}
      </nav>
      <div className="tools">
        {(
          [
            ["/search", "লেখা খুঁজুন", Search],
            ["/saved", "সংরক্ষিত লেখা", Bookmark],
          ] as const
        ).map(([href, name, Icon]) => (
          <Button key={href} asChild variant="ghost" className="round">
            <Link
              href={href}
              aria-label={name}
              aria-current={pathname === href ? "page" : undefined}
            >
              <Icon />
            </Link>
          </Button>
        ))}
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <Brand />
      <span>বিজ্ঞান ও প্রযুক্তি বাংলায়</span>
      <Link href="/videos">সব ভিডিও</Link>
      <Link href="/blog">সব লেখা</Link>
      <Link href="/#studio">ভিডিও সেবা</Link>
    </footer>
  );
}
