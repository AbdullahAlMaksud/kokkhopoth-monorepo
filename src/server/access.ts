import "server-only";
import { authorized } from "@/lib/auth";
import { hasStorage } from "@/lib/db";
import { redirect } from "next/navigation";
export async function checkAccess(path: string) {
  if (!(await authorized()))
    redirect("/admin?next=" + encodeURIComponent(path));
  if (!hasStorage) redirect("/admin");
}
