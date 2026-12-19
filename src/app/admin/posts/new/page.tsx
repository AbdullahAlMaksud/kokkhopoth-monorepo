import { notFound } from "next/navigation";
import { query, type FeedItem } from "@/lib/db";
import { checkAccess, Screen } from "../../screen";
import { Editor } from "../../desk";
export const metadata = { title: "নতুন লেখা" };
export default async function NewPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string }>;
}) {
  const { source } = await searchParams;
  await checkAccess(
    "/admin/posts/new" +
      (typeof source === "string"
        ? "?source=" + encodeURIComponent(source)
        : ""),
  );
  if (source !== undefined && (typeof source !== "string" || !source))
    notFound();
  const [item] = source
    ? await query<FeedItem>("SELECT title,source,url FROM inbox WHERE url=$1", [
        source,
      ])
    : [];
  if (source && !item) notFound();
  return (
    <Screen section="editor">
      <Editor
        key={source || "new"}
        initial={item}
        enabled={!!process.env.GEMINI_API_KEY}
      />
    </Screen>
  );
}
