import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { allFleets, getAllCarSlugs } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cars, fleets] = await Promise.all([getAllCarSlugs(), allFleets()]);
  const paths: [string, number][] = [
    ["", 1],
    ["/cars", 0.9],
    ["/rent", 0.9],
    ["/rent-to-own", 0.9],
    ["/buy", 0.9],
    ["/for-fleets", 0.7],
    ["/about", 0.3],
    ["/contact", 0.3],
    ["/privacy", 0.1],
    ...cars.map((s) => [`/car/${s}`, 0.8] as [string, number]),
    ...fleets.map((f) => [`/fleet/${f.slug}`, 0.6] as [string, number]),
  ];
  const now = new Date();
  return paths.flatMap(([p, priority]) =>
    locales.map((l) => ({
      url: `${SITE_URL}/${l}${p}`,
      lastModified: now,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${SITE_URL}/${x}${p}`])) },
    })),
  );
}
