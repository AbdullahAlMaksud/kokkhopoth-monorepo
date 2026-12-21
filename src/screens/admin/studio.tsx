import { localMode } from "@/server/studio/local-llm.mjs";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { Studio } from "@/components/studio/studio";
export const metadata = { title: "ভিডিও স্টুডিও" };
export default async function StudioPage() {
  await checkAccess("/admin/studio");
  return (
    <Screen section="studio">
      <Studio
        enabled={localMode || !!process.env.GEMINI_API_KEY}
        local={localMode}
      />
    </Screen>
  );
}
