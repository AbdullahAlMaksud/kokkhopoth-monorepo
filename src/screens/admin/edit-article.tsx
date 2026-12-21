import { notFound } from "next/navigation";
import { query } from "@/lib/db";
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
  const [row] = await query<{ payload: string; published: number }>(
    "SELECT payload,published FROM articles WHERE id=$1",
    [id],
  );
  if (!row) notFound();
  const { paragraphs, ...fields }: Story = JSON.parse(row.payload);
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
