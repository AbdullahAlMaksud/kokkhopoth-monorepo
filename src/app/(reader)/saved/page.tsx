import { ArticleGrid } from "@/components/magazine";
import { archive } from "@/lib/db";
export const metadata = { title: "সংরক্ষিত লেখা", robots: { index: false } };
export const revalidate = 3600;
export default async function SavedPage() {
  return (
    <main className="block">
      <div className="section-head">
        <h1>সংরক্ষিত লেখা</h1>
        <span>এই ব্রাউজারে সংরক্ষিত</span>
      </div>
      <ArticleGrid items={await archive()} savedOnly />
    </main>
  );
}
