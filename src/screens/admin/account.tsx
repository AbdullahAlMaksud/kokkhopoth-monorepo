import { Screen } from "@/components/admin/screen";
import { AccountForms } from "@/components/admin/security/account-forms";
import { checkAccess } from "@/server/access";
import { roleNames } from "@/lib/roles";
export const metadata = { title: "আমার অ্যাকাউন্ট" };
export default async function Account() {
  const member = await checkAccess("/admin/account");
  return (
    <Screen section="account">
      <h2 className="text-2xl font-bold">আমার অ্যাকাউন্ট</h2>
      <p className="mb-6 mt-2 break-all text-sm">
        {roleNames[member.role]} · {member.email}
      </p>
      <AccountForms />
    </Screen>
  );
}
