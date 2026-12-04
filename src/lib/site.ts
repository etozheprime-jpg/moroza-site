import type { Metadata } from "next";
import { locales, ogLocale, type Locale } from "./i18n";

/** Production domain. Set NEXT_PUBLIC_SITE_URL when the domain is bought. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://moroza-site.etozheprime.workers.dev").replace(/\/$/, "");
/** Search engines are kept out until the real domain and real listings are live. Set NEXT_PUBLIC_ALLOW_INDEXING=1 to open. */
export const ALLOW_INDEX = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "1";
export const SITE_NAME = "MOROZA";

/** Build a localized path: href("lt", "/cars") -> "/lt/cars" */
export const href = (lang: Locale, path = "") => `/${lang}${path === "/" ? "" : path}`;

/** Canonical + hreflang alternates for a path that exists in every language. */
export function alternates(lang: Locale, path = "") {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${SITE_URL}${href(l, path)}`;
  languages["x-default"] = `${SITE_URL}${href("lt", path)}`;
  return { canonical: `${SITE_URL}${href(lang, path)}`, languages };
}

/** Standard page metadata: title, description, canonical, hreflang, Open Graph, Twitter. */
export function pageMeta(lang: Locale, path: string, title: string, description: string, extra: Partial<Metadata> = {}): Metadata {
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: `${SITE_URL}${href(lang, path)}`,
      locale: ogLocale[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title, description },
    ...extra,
  };
}

export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
