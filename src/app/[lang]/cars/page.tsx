import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { Listing } from "@/components/Listing";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/cars">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  const filtered = Object.keys(await searchParams).length > 0;
  // Filtered result pages are not indexed; the canonical points to the clean list.
  return pageMeta(lang, "/cars", t.cars.title, t.cars.desc, filtered ? { robots: { index: false, follow: true } } : {});
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/cars">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return <Listing lang={lang} t={t} path="/cars" h1={t.cars.h1} intro={t.cars.desc} sp={await searchParams} />;
}
