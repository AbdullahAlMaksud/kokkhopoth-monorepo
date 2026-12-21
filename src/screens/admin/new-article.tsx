import { notFound } from "next/navigation";
import { inbox } from "@/lib/db";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { Editor } from "@/components/admin/article-editor";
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
  const [item] = source ? await inbox(source) : [];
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
