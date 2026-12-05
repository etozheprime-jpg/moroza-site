import type { ReactNode } from "react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { DemoBanner } from "@/components/site/demo-banner";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoBanner />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
