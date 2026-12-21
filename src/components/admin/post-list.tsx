"use client";
import { Button } from "@/components/ui/button";
import { useTask } from "./use-task";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Pin } from "lucide-react";
import type { Entry } from "@/lib/content";
import { dailyId, dhakaDate } from "@/lib/daily.mjs";
import { pin } from "@/server/actions/editor";
export function Posts({
  posts,
  calendar,
}: {
  posts: Entry[];
  calendar: Record<string, string>;
}) {
  const { pending, run, report, feedback } = useTask();
  const [day, setDay] = useState(dhakaDate());
  const live = posts.filter((p) => p.published).map((p) => p.story.id);
  const selected = dailyId(live, calendar, day || dhakaDate());
  return (
    <>
      {feedback}
      <label className="desk-row">
        দিনের নির্বাচিত খবর · ঢাকা সময়
        <Input
          className="max-w-48"
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
        />
      </label>
      {posts.map(({ story: s, published }) => (
        <div className="desk-row entry" key={s.id}>
          <div>
            <small>
              {published ? s.category : "খসড়া"}
              {s.id === selected ? " · দিনের খবর" : ""}
            </small>
            <h2>
              {published ? (
                <Link href={"/blog/" + s.id}>{s.title}</Link>
              ) : (
                s.title
              )}
            </h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button asChild variant="outline">
              <Link href={"/admin/posts/" + s.id + "/edit"}>সম্পাদনা</Link>
            </Button>
            {published && (
              <Button
                disabled={!day || pending || calendar[day] === s.id}
                variant={s.id === selected ? "default" : "outline"}
                onClick={() =>
                  run(async () => {
                    await pin(day, s.id);
                    report("নির্বাচিত দিনের জন্য পিন করা হয়েছে।");
                  })
                }
              >
                <Pin />
                {calendar[day] === s.id ? "পিন করা" : "পিন করুন"}
              </Button>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
