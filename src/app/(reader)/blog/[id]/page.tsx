import { article } from "@/lib/db";
import { Reader } from "@/components/magazine";
import { notFound } from "next/navigation";
import { cache } from "react";
const get = cache(article);
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const story = await get((await params).id);
  return { title: story?.title, description: story?.paragraphs[0] };
}
export default async function Page({ params }: Props) {
  const story = await get((await params).id);
  if (!story) notFound();
  return <Reader story={story} />;
}
