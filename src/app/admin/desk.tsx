"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Entry } from "@/lib/content";
import type { FeedItem } from "@/lib/db";
import { dailyId, dhakaDate } from "@/lib/daily.mjs";
import { translate, pin, save, sync } from "./actions";
import { Pin, RefreshCw } from "lucide-react";

const blank = {
  id: undefined as string | undefined,
  title: "",
  category: "বিজ্ঞান",
  image: "orbit",
  source: "",
  url: "",
  video: "",
  body: "",
};
function useTask() {
  const [status, report] = useState("");
  const [pending, start] = useTransition();
  function run(action: () => Promise<void>) {
    report("");
    start(async () => {
      try {
        await action();
      } catch {
        report("কাজটি সম্পন্ন হয়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।");
      }
    });
  }
  return {
    pending,
    run,
    report,
    feedback: <p role="status">{pending ? "কাজ চলছে…" : status}</p>,
  };
}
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
            {s.id.includes("-") && s.id.length === 36 && (
              <Button asChild variant="outline">
                <Link href={"/admin/posts/" + s.id + "/edit"}>সম্পাদনা</Link>
              </Button>
            )}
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
export function Editor({
  initial,
  published = false,
  enabled,
}: {
  initial?: Partial<typeof blank>;
  published?: boolean;
  enabled: boolean;
}) {
  const router = useRouter();
  const { pending, run, report, feedback } = useTask();
  const [draft, edit] = useState({ ...blank, ...initial });
  const [original, setOriginal] = useState("");
  const [output, setOutput] = useState("");
  function submit(published: boolean) {
    run(async () => {
      const res = await save({ ...draft, published });
      if (!res.id) {
        report(res.error || "সংরক্ষণ করা যায়নি");
        return;
      }
      if (!draft.id) {
        edit((d) => ({ ...d, id: res.id }));
        router.replace("/admin/posts/" + res.id + "/edit");
      }
      report(published ? "লেখাটি প্রকাশিত হয়েছে।" : "খসড়া সংরক্ষণ করা হয়েছে।");
    });
  }
  return (
    <>
      <h2 className="mb-4 text-xl font-bold">
        {draft.id ? "লেখা সম্পাদনা" : "নতুন লেখা"}
      </h2>
      {feedback}
      <fieldset disabled={pending} className="editor">
        <label className="full">
          শিরোনাম
          <Input
            maxLength={180}
            value={draft.title}
            onChange={(e) => edit({ ...draft, title: e.target.value })}
          />
        </label>
        <label>
          বিষয়
          <select
            value={draft.category}
            onChange={(e) => edit({ ...draft, category: e.target.value })}
          >
            {["বিজ্ঞান", "প্রযুক্তি", "মহাকাশ", "পৃথিবী"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          প্রচ্ছদ
          <select
            value={draft.image}
            onChange={(e) => edit({ ...draft, image: e.target.value })}
          >
            {Object.entries({
              orbit: "পৃথিবী",
              moon: "চাঁদ",
              sun: "সূর্য",
              "black-hole": "কৃষ্ণগহ্বর",
              tsunami: "সুনামি",
              seafloor: "সমুদ্রতল",
              radar: "রাডার",
              station: "মহাকাশ স্টেশন",
            }).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          সূত্রের নাম
          <Input
            value={draft.source}
            onChange={(e) => edit({ ...draft, source: e.target.value })}
          />
        </label>
        <label>
          সূত্রের লিংক
          <Input
            type="url"
            value={draft.url}
            onChange={(e) => edit({ ...draft, url: e.target.value })}
          />
        </label>
        <label className="full">
          ভিডিও লিংক (ঐচ্ছিক)
          <Input
            placeholder="YouTube অথবা Facebook"
            value={draft.video}
            onChange={(e) => edit({ ...draft, video: e.target.value })}
          />
        </label>
        <div>
          <label>
            অনুমতিপ্রাপ্ত মূল লেখা
            <Textarea
              maxLength={18000}
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
            />
          </label>
          <Button
            disabled={!enabled || !original.trim()}
            onClick={() =>
              run(async () => {
                const result = await translate(original);
                if (result.text) setOutput(result.text);
                else report(result.error || "অনুবাদ করা যায়নি।");
              })
            }
          >
            Gemini দিয়ে অনুবাদ করুন
          </Button>
          <p>
            {enabled
              ? "শুধু মূল লেখাটি Google-এ পাঠানো হবে। ব্যক্তিগত তথ্য দেবেন না।"
              : "অনুবাদের জন্য সার্ভারে GEMINI_API_KEY দিন।"}
          </p>
        </div>
        <label>
          বাংলা লেখা
          <Textarea
            value={draft.body}
            onChange={(e) => edit({ ...draft, body: e.target.value })}
          />
        </label>
        {output && (
          <div className="full">
            <label>
              অনুবাদ যাচাই করুন
              <Textarea
                value={output}
                onChange={(e) => setOutput(e.target.value)}
              />
            </label>
            <Button
              onClick={() => {
                edit({
                  ...draft,
                  body: [draft.body, output].filter(Boolean).join("\n\n"),
                });
                setOutput("");
              }}
            >
              বাংলা লেখায় যোগ করুন
            </Button>
          </div>
        )}
        <div className="full flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => submit(false)}>
            {published ? "প্রকাশ তুলে খসড়ায় রাখুন" : "খসড়া রাখুন"}
          </Button>
          <Button onClick={() => submit(true)}>প্রকাশ করুন</Button>
        </div>
      </fieldset>
    </>
  );
}
