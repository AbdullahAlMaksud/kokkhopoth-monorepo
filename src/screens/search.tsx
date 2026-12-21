import { Archive, type ArchiveProps } from "@/components/archive";
export const metadata = { title: "লেখা খুঁজুন", robots: { index: false } };
export default function SearchPage(props: ArchiveProps) {
  return <Archive {...props} search />;
}
