import type { MetadataRoute } from "next";
import { allListings } from "@/lib/data/repository";
import { allLangs, hreflang, SITE_URL } from "@/lib/i18n/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/catalog/", ...allListings().map((lv) => `/car/${lv.vehicle.slug}/`)];
  return paths.flatMap((p) =>
    allLangs.map((lang) => ({
      url: `${SITE_URL}/lt/${lang}${p}`,
      changeFrequency: p === "/" || p === "/catalog/" ? ("daily" as const) : ("weekly" as const),
      priority: p === "/" ? 1 : p === "/catalog/" ? 0.9 : 0.7,
      alternates: { languages: Object.fromEntries(allLangs.map((l) => [hreflang[l], `${SITE_URL}/lt/${l}${p}`])) },
    })),
  );
}
