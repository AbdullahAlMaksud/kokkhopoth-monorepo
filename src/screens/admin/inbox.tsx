import { inbox } from "@/lib/db";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { Inbox } from "@/components/admin/inbox";
export const metadata = { title: "ইনবক্স" };
export default async function InboxPage() {
  await checkAccess("/admin/inbox");
  return (
    <Screen section="inbox">
      <Inbox feed={await inbox()} />
    </Screen>
  );
}
