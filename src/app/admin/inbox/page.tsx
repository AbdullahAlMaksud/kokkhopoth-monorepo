import { inbox } from "@/lib/db";
import { checkAccess, Screen } from "../screen";
import { Inbox } from "../desk";
export const metadata = { title: "ইনবক্স" };
export default async function InboxPage() {
  await checkAccess("/admin/inbox");
  return (
    <Screen section="inbox">
      <Inbox feed={await inbox()} />
    </Screen>
  );
}
