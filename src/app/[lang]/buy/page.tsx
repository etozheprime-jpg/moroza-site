import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { Listing } from "@/components/Listing";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/buy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  const filtered = Object.keys(await searchParams).length > 0;
  return pageMeta(lang, "/buy", t.cars.buyTitle, t.cars.buyDesc, filtered ? { robots: { index: false, follow: true } } : {});
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/buy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return <Listing lang={lang} t={t} deal="buy" path="/buy" h1={t.cars.buyTitle} intro={t.cars.buyDesc} sp={await searchParams} />;
}
