import { notFound } from "next/navigation";
import { Studio } from "../admin/studio/studio";

export const metadata = {
  title: "ভিডিও স্টুডিও প্রিভিউ",
  robots: { index: false, follow: false },
};
export default function StudioDemo() {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  return (
    <main className="admin py-8">
      <section className="desk-panel">
        <Studio enabled={false} demo />
      </section>
    </main>
  );
}
