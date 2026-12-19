import { Archive, type ArchiveProps } from "@/components/archive";
export const metadata = { title: "সব লেখা" };
export default function BlogPage(props: ArchiveProps) {
  return <Archive {...props} />;
}
