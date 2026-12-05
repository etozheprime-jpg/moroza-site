import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminSections, canAccessAdmin, getSession } from "@/lib/data/session";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { LangSwitch } from "@/components/site/lang-switch";
import { DemoBanner } from "@/components/site/demo-banner";
import { Badge } from "@/components/ui/badge";
import { AdminNav } from "@/components/app/admin-nav";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = await getSession();
  if (!s) redirect({ href: { pathname: "/login", query: { next: `/${locale}/admin` } }, locale });
  if (!s!.adminRole) redirect({ href: "/app", locale });
  const t = await getTranslations("admin");
  const items = adminSections.filter((sec) => canAccessAdmin(s!.adminRole, sec)).map((sec) => ({ key: sec, href: sec === "overview" ? "/admin" : `/admin/${sec}`, label: t(sec) }));
  return (
    <div className="min-h-dvh">
      <DemoBanner />
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-ink px-4 text-bg lg:px-6">
        <Link href="/admin" className="flex items-center gap-2"><Logo /><span className="text-xs uppercase tracking-widest opacity-70">{t("title")}</span></Link>
        <div className="ml-auto flex items-center gap-2">
          <Badge tone="brand">{t(`role.${s!.adminRole!}`)}</Badge>
          <Link href="/app" className="hidden text-sm opacity-80 hover:opacity-100 sm:inline">{s!.profile.full_name}</Link>
          <Suspense><LangSwitch className="hidden bg-white/10 sm:inline-flex" /></Suspense>
          <ThemeToggle />
        </div>
      </header>
      <div className="lg:flex">
        <AdminNav items={items} />
        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
