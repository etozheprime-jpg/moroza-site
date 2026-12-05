import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { Catalog } from "@/components/market/catalog";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "meta" });
  const filtered = Object.keys(sp).some((k) => k !== "page");
  // filtered result pages are not indexed (canonical points to the clean list)
  return pageMeta(locale, "/rent-to-own", t("rtoTitle", { city: { en: "Lithuania", lt: "Lietuva", ru: "Литва" }[locale] }), t("rtoDescription"), { noindex: filtered });
}

export default async function Page({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("catalog");
  const tm = await getTranslations("meta");
  return <Catalog preset={"rent_to_own"} basePath="/rent-to-own" title={t("rtoTitle")} subtitle={tm("rtoDescription")} searchParams={await searchParams} />;
}
