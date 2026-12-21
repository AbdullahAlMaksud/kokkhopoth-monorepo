import { Screen } from "@/components/admin/screen";
import { TeamForms } from "@/components/admin/security/team-forms";
import { checkAccess } from "@/server/access";
import { members } from "@/server/security/membership";
export const metadata = { title: "টিম ও রোল" };
export default async function Team() {
  const owner = await checkAccess("/admin/team");
  return (
    <Screen section="team">
      <h2 className="text-2xl font-bold">টিম ও রোল</h2>
      <p className="mb-6 mt-2 break-all text-sm">মালিক · {owner.email}</p>
      <TeamForms people={await members()} />
    </Screen>
  );
}
