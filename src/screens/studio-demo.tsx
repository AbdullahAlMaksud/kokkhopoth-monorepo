import { Studio } from "@/components/studio/studio";

export const metadata = {
  title: "ভিডিও স্টুডিও ডেমো",
  robots: { index: false, follow: false },
};
export default function StudioDemo() {
  return (
    <main className="admin py-8">
      <section className="desk-panel">
        <Studio enabled={false} demo />
      </section>
    </main>
  );
}
