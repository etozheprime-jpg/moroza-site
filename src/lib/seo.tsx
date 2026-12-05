import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { locales, type AppPathname, type Locale } from "@/i18n/routing";
import { SITE_URL } from "@/lib/supabase/env";

type Href = AppPathname | { pathname: AppPathname; params: Record<string, string> };

export function localizedUrl(locale: Locale, href: Href) {
  return SITE_URL + getPathname({ locale, href: href as never });
}

/** Canonical + hreflang alternates (incl. x-default → en) + Open Graph for a page. */
export function pageMeta(locale: Locale, href: Href, title: string, description: string, opts?: { image?: string; noindex?: boolean; type?: "website" | "article"; absolute?: boolean }): Metadata {
  const languages = Object.fromEntries(locales.map((l) => [l, localizedUrl(l, href)]));
  return {
    title: opts?.absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: localizedUrl(locale, href), languages: { ...languages, "x-default": localizedUrl("en", href) } },
    openGraph: {
      type: opts?.type ?? "website",
      siteName: "MOROZA",
      title,
      description,
      url: localizedUrl(locale, href),
      locale: { en: "en_GB", lt: "lt_LT", ru: "ru_RU" }[locale],
      images: opts?.image ? [{ url: opts.image, width: 1200, height: 630 }] : [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description },
    robots: opts?.noindex ? { index: false, follow: false } : undefined,
  };
}

export function JsonLd({ data }: { data: unknown }) {
  // JSON.stringify output is escaped against </script> injection
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
