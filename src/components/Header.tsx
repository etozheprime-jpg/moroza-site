import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import { href } from "@/lib/site";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";

export function Header({ lang, t }: { lang: Locale; t: Dict }) {
  const links: [string, string][] = [
    ["/rent", t.nav.rent],
    ["/rent-to-own", t.nav.rto],
    ["/buy", t.nav.buy],
    ["/for-fleets", t.nav.fleets],
  ];
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href={href(lang)} aria-label="MOROZA">
          <Logo />
        </Link>
        <nav className="main-nav" aria-label="Main">
          {links.map(([p, l]) => (
            <Link key={p} href={href(lang, p)}>{l}</Link>
          ))}
        </nav>
        <div className="header-right">
          <LangSwitch lang={lang} />
          <Link href={href(lang, "/dashboard")} className="btn btn-ghost btn-sm hide-sm">{t.nav.login}</Link>
          <details className="mobile-menu">
            <summary aria-label={t.nav.menu}><span /><span /><span /></summary>
            <nav aria-label={t.nav.menu}>
              <Link href={href(lang, "/cars")}>{t.nav.cars}</Link>
              {links.map(([p, l]) => (
                <Link key={p} href={href(lang, p)}>{l}</Link>
              ))}
              <Link href={href(lang, "/dashboard")}>{t.nav.login}</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
