import { authorized } from "@/lib/auth";
import { hasStorage } from "@/lib/db";
import { redirect } from "next/navigation";
import { Brand } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { signOut } from "./actions";
import Link from "next/link";

export async function checkAccess(path: string) {
  if (!(await authorized()))
    redirect("/admin?next=" + encodeURIComponent(path));
  if (!hasStorage) redirect("/admin");
}

export function Screen({
  section,
  children,
}: {
  section:
    "posts" | "inbox" | "editor" | "products" | "views" | "studio" | "videos";
  children: React.ReactNode;
}) {
  return (
    <main className="admin">
      <header>
        <Brand />
        <form action={signOut}>
          <Button variant="outline">লগ আউট</Button>
        </form>
      </header>
      <div className="desk-row">
        <h1>সম্পাদনা ডেস্ক</h1>
        <div className="desk-links">
          {(
            [
              ["posts", "/admin/posts", "লেখা ও পিন"],
              ["inbox", "/admin/inbox", "ইনবক্স"],
              ["editor", "/admin/posts/new", "নতুন লেখা"],
              ["videos", "/admin/videos", "ভিডিও"],
              ["studio", "/admin/studio", "ভিডিও স্টুডিও"],
              ["products", "/admin/products", "পণ্য"],
              ["views", "/admin/views", "ভিউ"],
            ] as const
          ).map(([id, href, label]) => (
            <Button
              variant={section === id ? "default" : "outline"}
              key={href}
              asChild
            >
              <Link
                href={href}
                aria-current={
                  section === id && id !== "editor" ? "page" : undefined
                }
              >
                {label}
              </Link>
            </Button>
          ))}
        </div>
      </div>
      <section className="desk-panel">{children}</section>
    </main>
  );
}
