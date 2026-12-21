import { canVisit, roleNames } from "@/lib/roles";
import { currentMember } from "@/lib/auth";
import { Brand } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { signOut } from "@/server/actions/editor";
import Link from "next/link";

export async function Screen({
  section,
  children,
}: {
  section:
    | "account"
    | "team"
    | "posts"
    | "inbox"
    | "editor"
    | "products"
    | "views"
    | "studio"
    | "videos";
  children: React.ReactNode;
}) {
  const member = await currentMember();
  if (!member) return null;
  return (
    <main className="admin">
      <header>
        <Brand />
        <Link href="/admin/account" className="text-sm font-semibold">
          {roleNames[member.role]} · আমার অ্যাকাউন্ট
        </Link>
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
              ["team", "/admin/team", "টিম ও রোল"],
            ] as const
          )
            .filter(([, href]) => canVisit(member.role, href))
            .map(([id, href, label]) => (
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
