import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GitCompareArrows } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getListingsByIds } from "@/lib/data/listings";
import { formatMoney } from "@/lib/domain/money";
import { listingSlug } from "@/lib/domain/slug";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/compare", t("compareTitle"), t("compareTitle"), { noindex: true });
}

export default async function ComparePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ ids?: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const ids = ((await searchParams).ids ?? "").split(",").filter((x) => /^[0-9a-f-]{36}$/.test(x)).slice(0, 4);
  const items = await getListingsByIds(ids);
  const m = (c: number | null | undefined) => formatMoney(c, locale);
  const rows: [string, (l: (typeof items)[number]) => string][] = [
    [t("catalog.offerType"), (l) => t(`offer.${l.offer_type!}`)],
    [t("car.year"), (l) => String(l.year)],
    [t("car.mileage"), (l) => `${new Intl.NumberFormat(locale).format(l.mileage_km ?? 0)} km`],
    [t("car.fuel"), (l) => t(`fuel.${l.fuel!}`)],
    [t("car.gearbox"), (l) => t(`gearbox.${l.gearbox!}`)],
    [t("car.city"), (l) => (locale === "lt" ? l.city_lt : locale === "ru" ? l.city_ru : l.city_en) ?? ""],
    [t("car.deposit"), (l) => m(l.deposit_cents)],
    [t("car.upfront"), (l) => m(l.upfront_cents)],
    [t("car.monthlyEquivalent"), (l) => (l.offer_type === "sale" ? "—" : m(l.monthly_cost_cents))],
    [t("car.totalCost"), (l) => m(l.total_cost_cents)],
    [t("car.provider"), (l) => l.org_name ?? t("catalog.privateSeller")],
  ];
  return (
    <StaticPage title={t("compare.title")} subtitle={t("compare.maxHint")}>
      {items.length === 0 ? (
        <EmptyState icon={<GitCompareArrows className="size-6" />} title={t("compare.empty")} action={<Button asChild><Link href="/cars">{t("home.ctaFind")}</Link></Button>} />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-border bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="w-44" />
                {items.map((l) => (
                  <th key={l.id} className="p-4 text-left align-top">
                    <Link href={{ pathname: "/cars/[slug]", params: { slug: listingSlug({ id: l.id!, title: l.title! }) } }} className="block">
                      <div className="relative mb-2 aspect-[16/10] overflow-hidden rounded-xl bg-surface-2">{l.cover_url ? <Image src={l.cover_url} alt="" fill sizes="240px" className="object-cover" /> : null}</div>
                      <span className="font-semibold">{l.title}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(([label, f]) => (
                <tr key={label}><th className="bg-surface-2 p-3 text-left font-medium text-muted">{label}</th>{items.map((l) => <td key={l.id} className="p-3 tabular">{f(l)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StaticPage>
  );
}
