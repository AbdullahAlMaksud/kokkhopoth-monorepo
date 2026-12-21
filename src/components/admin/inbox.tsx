"use client";
import { Button } from "@/components/ui/button";
import { useTask } from "./use-task";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import type { FeedItem } from "@/lib/db";
import { sync } from "@/server/actions/editor";
export function Inbox({ feed }: { feed: FeedItem[] }) {
  const { pending, run, report, feedback } = useTask();
  return (
    <>
      {feedback}
      <div className="desk-row">
        <h2>NASA · ESA · MIT News</h2>
        <Button
          disabled={pending}
          onClick={() =>
            run(async () => {
              const result = await sync();
              report(
                "নতুন লেখা " +
                  result.added.toLocaleString("bn") +
                  "টি। " +
                  (result.failed.length
                    ? "সাড়া দেয়নি " + result.failed.join(", ")
                    : ""),
              );
            })
          }
        >
          <RefreshCw />
          খবর সংগ্রহ করুন
        </Button>
      </div>
      {!feed.length && <p>নতুন লেখা আনতে উপরের বাটনটি চাপুন।</p>}
      {feed.map((item) => (
        <div className="desk-row entry" key={item.url}>
          <div>
            <small>{item.source}</small>
            <h2>
              <a href={item.url} target="_blank" rel="noopener">
                {item.title}
              </a>
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link
              href={{
                pathname: "/admin/posts/new",
                query: { source: item.url },
              }}
            >
              খসড়া শুরু
            </Link>
          </Button>
        </div>
      ))}
    </>
  );
}
