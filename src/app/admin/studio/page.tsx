import { checkAccess, Screen } from "../screen";
import { Studio } from "./studio";
export const metadata = { title: "ভিডিও স্টুডিও" };
export default async function StudioPage() {
  await checkAccess("/admin/studio");
  return (
    <Screen section="studio">
      <Studio enabled={!!process.env.GEMINI_API_KEY} />
    </Screen>
  );
}
