import type { Metadata } from "next";
import { allLangs, hreflang, ogLocale, SITE_URL, type Lang } from "@/lib/i18n/config";

/** Builds canonical + hreflang alternates for a path that exists in every language. */
export function pageMeta(opts: {
  country: string;
  lang: Lang;
  path: string; // after /{country}/{lang}, starting with "/" and ending with "/"
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const url = (l: Lang) => `${SITE_URL}/${opts.country}/${l}${opts.path}`;
  const languages: Record<string, string> = {};
  for (const l of allLangs) languages[hreflang[l]] = url(l);
  languages["x-default"] = url("lt");
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url(opts.lang), languages },
    openGraph: {
      type: "website",
      url: url(opts.lang),
      siteName: "MOROZA",
      title: opts.title,
      description: opts.description,
      locale: ogLocale[opts.lang],
      images: [{ url: opts.image ?? `${SITE_URL}/icons/og-image.png`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
  };
}
