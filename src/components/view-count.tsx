"use client";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

export function ViewCount({
  target,
  hidden = false,
}: {
  target: string;
  hidden?: boolean;
}) {
  const [stats, setStats] = useState<{ target: string; total: number }>();
  useEffect(() => {
    let active = true;
    let sent = false;
    const record = async () => {
      if (sent || document.visibilityState !== "visible") return;
      sent = true;
      let visitor: string = crypto.randomUUID();
      try {
        const key = "kp-view-id";
        const stored = localStorage.getItem(key);
        if (stored && /^[a-f0-9-]{36}$/.test(stored)) visitor = stored;
        else localStorage.setItem(key, visitor);
      } catch {
        /* Private browsing may disable storage. */
      }
      try {
        const response = await fetch("/api/views", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target, visitor }),
        });
        if (response.status === 204 || !response.ok || !active) return;
        const data = await response.json();
        if (active && Number.isSafeInteger(data.total))
          setStats({ target, total: data.total });
      } catch {
        /* Analytics must never block reading. */
      }
    };
    const timer = setTimeout(record, 350);
    document.addEventListener("visibilitychange", record);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", record);
    };
  }, [target]);
  if (hidden || stats?.target !== target) return null;
  return (
    <span className="view-count">
      <Eye size={17} />
      {stats.total.toLocaleString("bn-BD")} ভিউ
    </span>
  );
}
