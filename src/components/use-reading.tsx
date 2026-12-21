import { useEffect, useState } from "react";
import { BookOpen, Bookmark, Share2 } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import type { Story } from "@/lib/content";
export const path = (s: Story) => "/blog/" + s.id;
export const image = (id: string) => "/images/" + id + ".webp";
export function useReading(home = false) {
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
