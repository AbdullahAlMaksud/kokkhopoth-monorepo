import { configured } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Recovery } from "@/components/admin/security/recovery";

import { connection } from "next/server";
export const metadata = {
  title: "পাসওয়ার্ড পুনরুদ্ধার",
  referrer: "no-referrer" as const,
  robots: { index: false, follow: false },
};
export default async function ForgotPassword() {
  await connection();
  if (!configured) redirect("/admin");
  return <Recovery />;
}
