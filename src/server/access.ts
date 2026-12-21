import "server-only";
import { currentMember } from "@/lib/auth";
import { canVisit, defaultPage } from "@/lib/roles";
import { redirect } from "next/navigation";
export async function checkAccess(path: string) {
  const member = await currentMember();
  if (!member) redirect("/admin?next=" + encodeURIComponent(path));
  if (!canVisit(member.role, path)) redirect(defaultPage(member.role));
  return member;
}
