"use client";
import { RichEditor, useArticleEditor } from "./rich-text/editor";
import { fromText } from "@/lib/rich-text";
import type { JSONContent } from "@tiptap/core";
import { Button } from "@/components/ui/button";
import { useTask } from "./use-task";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { save, translate } from "@/server/actions/editor";
const blank = {
  id: undefined as string | undefined,
  title: "",
  category: "বিজ্ঞান",
  image: "orbit",
  source: "",
  url: "",
  video: "",
  body: "",
  richText: undefined as JSONContent | undefined,
};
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
  const editor = useArticleEditor(
    initial?.body ?? "",
    initial?.richText,
    pending,
  );
  const [original, setOriginal] = useState("");
  const [output, setOutput] = useState("");
  function submit(published: boolean) {
    if (!editor || editor.isEmpty) return report("বাংলা লেখা যোগ করুন।");
    run(async () => {
      const { body: _, ...fields } = draft;
      const res = await save({
        ...fields,
        richText: editor.getJSON(),
        published,
      });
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
        <RichEditor editor={editor} />
        {enabled && (
          <details className="full">
            <summary className="cursor-pointer font-semibold">
              AI দিয়ে অনুবাদ যোগ করুন
            </summary>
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
            <p>শুধু মূল লেখাটি Google-এ পাঠানো হবে। ব্যক্তিগত তথ্য দেবেন না।</p>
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
                    if (!editor || !output.trim()) return;
                    editor
                      .chain()
                      .focus("end")
                      .insertContentAt(
                        editor.state.doc.content.size,
                        fromText(output).content!,
                      )
                      .run();
                    setOutput("");
                  }}
                >
                  বাংলা লেখায় যোগ করুন
                </Button>
              </div>
            )}
          </details>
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
