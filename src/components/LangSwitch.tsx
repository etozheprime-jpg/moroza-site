"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

export function LangSwitch({ lang }: { lang: Locale }) {
  const path = usePathname() || `/${lang}`;
  const rest = path.replace(/^\/(lt|ru|en)(?=\/|$)/, "");
  return (
    <div className="lang" role="group" aria-label="Language">
      {locales.map((l) => (
        <Link key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} className={l === lang ? "on" : ""}>
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
