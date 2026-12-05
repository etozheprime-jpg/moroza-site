import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/site/logo";
import { LangSwitch } from "@/components/site/lang-switch";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { DemoBanner } from "@/components/site/demo-banner";
import { Suspense } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBanner />
      <div className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/"><Logo /></Link>
        <div className="flex items-center gap-2"><Suspense><LangSwitch /></Suspense><ThemeToggle /></div>
      </div>
      <main className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:items-center">{children}</main>
    </div>
  );
}
