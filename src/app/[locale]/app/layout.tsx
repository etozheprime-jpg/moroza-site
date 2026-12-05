import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { createClient } from "@/lib/supabase/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { LangSwitch } from "@/components/site/lang-switch";
import { DemoBanner } from "@/components/site/demo-banner";
import { Notice } from "@/components/ui/misc";
import { AppNav, BottomNav, type NavGroup } from "@/components/app/app-nav";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const session = await getSession();
  if (!session) redirect({ href: { pathname: "/login", query: { next: `/${locale}/app` } }, locale });
  const s = session!;
  const t = await getTranslations("app");
  const org = await getActiveOrg(s);
  const supabase = await createClient();
  const [{ count: unread }, { count: openRequests }] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", s.userId).is("read_at", null),
    org ? supabase.from("deals").select("id", { count: "exact", head: true }).eq("org_id", org.org_id).in("status", ["requested", "received", "terms_proposed"]) : Promise.resolve({ count: 0 }),
  ]);

  const isDriver = s.roles.includes("driver");
  const isSeller = s.roles.includes("seller");
  const groups: NavGroup[] = [{
    items: [
      { href: "/app", label: t("dashboard"), icon: "LayoutDashboard" },
      { href: "/app/deals", label: t("myDeals"), icon: "Handshake" },
      ...(isDriver ? [
        { href: "/app/payments", label: t("payments"), icon: "CreditCard" as const },
        { href: "/app/documents", label: t("documents"), icon: "FileText" as const },
        { href: "/app/favorites", label: t("favorites"), icon: "Heart" as const },
      ] : []),
      { href: "/app/notifications", label: t("notifications"), icon: "Bell" },
      { href: "/app/profile", label: t("profile"), icon: "User" },
    ],
  }];
  if (org) {
    groups.push({
      title: org.org.name,
      items: [
        { href: "/app/fleet", label: t("fleet"), icon: "Building2", badge: openRequests ?? 0 },
        { href: "/app/listings", label: t("fleetCars"), icon: "Car" },
        { href: "/app/fleet/clients", label: t("clients"), icon: "Users" },
        { href: "/app/fleet/finance", label: t("finance"), icon: "Wallet" },
        { href: "/app/fleet/team", label: t("team"), icon: "Users" },
        { href: "/app/fleet/subscription", label: t("subscription"), icon: "BadgePercent" },
        { href: "/app/fleet/company", label: t("company"), icon: "ListChecks" },
      ],
    });
  } else if (isSeller) {
    groups.push({ title: t("roleSeller"), items: [{ href: "/app/listings", label: t("myListings"), icon: "Tag" }] });
  }
  const bottom = org
    ? [{ href: "/app/fleet", label: t("fleet"), icon: "Building2" as const }, { href: "/app/deals", label: t("myDeals"), icon: "Handshake" as const }, { href: "/app/listings", label: t("fleetCars"), icon: "Car" as const }, { href: "/app/notifications", label: t("notifications"), icon: "Bell" as const }, { href: "/app/profile", label: t("profile"), icon: "User" as const }]
    : [{ href: "/app", label: t("dashboard"), icon: "LayoutDashboard" as const }, { href: "/app/deals", label: t("myDeals"), icon: "Handshake" as const }, isSeller && !isDriver ? { href: "/app/listings", label: t("myListings"), icon: "Tag" as const } : { href: "/app/payments", label: t("payments"), icon: "CreditCard" as const }, { href: "/app/notifications", label: t("notifications"), icon: "Bell" as const }, { href: "/app/profile", label: t("profile"), icon: "User" as const }];

  return (
    <div className="min-h-dvh">
      <DemoBanner />
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-bg/90 px-4 backdrop-blur lg:px-6">
        <Link href="/"><Logo /></Link>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-sm text-muted sm:inline">{s.profile.full_name}</span>
          <Suspense><LangSwitch className="hidden sm:inline-flex" /></Suspense>
          <ThemeToggle />
        </div>
      </header>
      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 border-r border-border bg-surface lg:block">
          <AppNav groups={groups} orgs={s.memberships.map((m) => ({ id: m.org_id, name: m.org.name }))} activeOrg={org?.org_id} admin={!!s.adminRole} unread={unread ?? 0} />
        </aside>
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12">
          {s.profile.blocked_at ? <Notice tone="bad" className="mb-6">{t("blocked", { reason: s.profile.blocked_reason ?? "" })}</Notice> : null}
          {children}
        </main>
      </div>
      <BottomNav items={bottom} unread={unread ?? 0} groups={groups} orgs={s.memberships.map((m) => ({ id: m.org_id, name: m.org.name }))} activeOrg={org?.org_id} admin={!!s.adminRole} />
    </div>
  );
}
