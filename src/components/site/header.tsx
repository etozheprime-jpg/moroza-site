import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getSession } from "@/lib/data/session";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/misc";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LangSwitch } from "./lang-switch";
import { MobileMenu } from "./mobile-menu";

export const NAV = [
  { href: "/rent", key: "rent" },
  { href: "/rent-to-own", key: "rentToOwn" },
  { href: "/buy", key: "buy" },
  { href: "/fleets", key: "fleets" },
  { href: "/how-it-works", key: "howItWorks" },
  { href: "/business", key: "business" },
  { href: "/pricing", key: "pricing" },
] as const;

export async function Header() {
  const t = await getTranslations("nav");
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur-md">
      <Container className="flex h-16 items-center gap-4">
        <Link href="/" className="shrink-0" aria-label="MOROZA"><Logo /></Link>
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink">
              {t(n.key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Suspense><LangSwitch className="hidden sm:inline-flex" /></Suspense>
          <ThemeToggle />
          {session ? (
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link href={session.adminRole && !session.memberships.length && session.roles.length <= 1 ? "/admin" : "/app"}>{t("dashboard")}</Link></Button>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="sm"><Link href="/login">{t("login")}</Link></Button>
              <Button asChild size="sm"><Link href="/register">{t("register")}</Link></Button>
            </div>
          )}
          <Suspense><MobileMenu loggedIn={!!session} /></Suspense>
        </div>
      </Container>
    </header>
  );
}
