import { Header, Footer } from "@/components/site-nav";
export default function ReaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="reader-head">
        <Header />
      </div>
      {children}
      <Footer />
    </>
  );
}
