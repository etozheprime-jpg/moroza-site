import Link from "next/link";
import type { Dict } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/config";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ country, lang, t }: { country: string; lang: Lang; t: Dict }) {
  const base = `/${country}/${lang}`;
  const links = [
    { href: `${base}/catalog/?segment=taxi`, label: t.nav.taxi },
    { href: `${base}/catalog/?segment=private`, label: t.nav.private },
    { href: `${base}/#fleets`, label: t.nav.fleets },
    { href: `${base}/#investors`, label: t.nav.investors },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:px-6">
        <Link href={`${base}/`} aria-label="MOROZA" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-[10px] px-3 py-2 text-[15px] text-text hover:bg-surface-2 hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <div className="hidden sm:block"><LangSwitch country={country} lang={lang} /></div>
          <ThemeToggle labels={t.theme} />
          <Link href={`${base}/login/`} className="btn-primary hidden h-9 items-center rounded-[10px] px-4 text-[14px] font-medium sm:inline-flex">
            {t.nav.login}
          </Link>
          <details className="relative lg:hidden">
            <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-[10px] border border-line text-ink" aria-label={t.nav.menu}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" /></svg>
            </summary>
            <div className="absolute right-0 mt-2 w-64 rounded-[12px] border border-line bg-surface p-2 shadow-card">
              <Link href={`${base}/catalog/`} className="block rounded-[8px] px-3 py-2.5 hover:bg-surface-2">{t.nav.catalog}</Link>
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block rounded-[8px] px-3 py-2.5 hover:bg-surface-2">{l.label}</Link>
              ))}
              <Link href={`${base}/login/`} className="block rounded-[8px] px-3 py-2.5 font-medium text-brand hover:bg-surface-2">{t.nav.login}</Link>
              <div className="px-3 pt-2 sm:hidden"><LangSwitch country={country} lang={lang} /></div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
