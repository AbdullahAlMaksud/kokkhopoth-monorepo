import { notFound } from "next/navigation";
import { findEntry } from "@/lib/db";
import type { Story } from "@/lib/content";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { Editor } from "@/components/admin/article-editor";
export const metadata = { title: "লেখা সম্পাদনা" };
export default async function EditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await checkAccess("/admin/posts/" + id + "/edit");
  const row = await findEntry(id, true);
  if (!row) notFound();
  const { paragraphs, ...fields }: Story = row.story;
  return (
    <Screen section="editor">
      <Editor
        key={id}
        initial={{ ...fields, body: paragraphs.join("\n\n") }}
        published={!!row.published}
        enabled={!!process.env.GEMINI_API_KEY}
      />
    </Screen>
  );
}
