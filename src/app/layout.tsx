import { AuthRedirect } from "@/components/admin/security/link-redirect";
import "@fontsource-variable/noto-serif";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import "@fontsource-variable/noto-serif-bengali";
import "@/styles/globals.css";
export const metadata = {
  title: { default: "কক্ষপথ | বিজ্ঞান ও প্রযুক্তি", template: "%s | কক্ষপথ" },
  description: "বাংলায় বিজ্ঞান ও প্রযুক্তির নির্বাচিত খবর, ভিডিও ও লেখা।",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};
export const runtime = "nodejs";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>
        <AuthRedirect />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
