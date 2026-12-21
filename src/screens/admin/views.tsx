import { channelClips } from "@/lib/channel-videos";
import Link from "next/link";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { archive } from "@/lib/db";
import { catalog } from "@/lib/products";
import { videoList } from "@/lib/videos";
import { viewTotals } from "@/lib/views";
export const metadata = { title: "ভিউ হিসাব" };
export default async function ViewsPage() {
  await checkAccess("/admin/views");
  const [items, products, totals] = await Promise.all([
    archive(),
    catalog(),
    viewTotals(),
  ]);
  const rows = [
    { target: "home", title: "হোমপেজ", type: "প্রচ্ছদ" },
    ...items.map((s) => ({
      target: "blog/" + s.id,
      title: s.title,
      type: "লেখা",
    })),
    ...videoList(items, await channelClips()).map((v) => ({
      target: "videos/" + v.id,
      title: v.title,
      type: "ভিডিও",
    })),
    ...products.map((p) => ({
      target: "products/" + p.id,
      title: p.name,
      type: "পণ্য",
    })),
  ]
    .map((r) => ({ ...r, total: totals.get(r.target) || 0 }))
    .sort((a, b) => b.total - a.total);
  return (
    <Screen section="views">
      <h2 className="text-2xl font-bold">
        প্রকাশিত পেজের মোট ভিউ ·{" "}
        {rows.reduce((sum, r) => sum + r.total, 0).toLocaleString("bn-BD")}
      </h2>
      <p className="my-4">
        একই ব্রাউজারে একই পেজ ৩০ মিনিটে একবার গণনা হয়। ভিডিওর হিসাব প্লেয়ার পেজ
        খোলার ভিত্তিতে।
      </p>
      {rows.map((r) => (
        <div key={r.target} className="desk-row entry">
          <div>
            <small>{r.type}</small>
            <h2>
              <Link href={r.target === "home" ? "/" : "/" + r.target}>
                {r.title}
              </Link>
            </h2>
          </div>
          <strong>{r.total.toLocaleString("bn-BD")} ভিউ</strong>
        </div>
      ))}
    </Screen>
  );
}
