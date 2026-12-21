import { authorized, configured } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";
import { destination } from "@/lib/admin-destination";
import { redirect } from "next/navigation";
export const metadata = { title: "সম্পাদকের প্রবেশ" };
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = destination((await searchParams).next);
  if (await authorized()) redirect(next);
  return (
    <main className="auth">
      <LoginForm next={next} configured={configured} />
    </main>
  );
}
