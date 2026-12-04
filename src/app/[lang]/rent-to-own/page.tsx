import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { Listing } from "@/components/Listing";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/rent-to-own">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  const filtered = Object.keys(await searchParams).length > 0;
  return pageMeta(lang, "/rent-to-own", t.cars.rtoTitle, t.cars.rtoDesc, filtered ? { robots: { index: false, follow: true } } : {});
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/rent-to-own">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return <Listing lang={lang} t={t} deal="rto" path="/rent-to-own" h1={t.cars.rtoTitle} intro={t.cars.rtoDesc} sp={await searchParams} />;
}
