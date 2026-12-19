export const metadata = { robots: { index: false, follow: false } };
export const maxDuration = 60;
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
