import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getPlansAndRules } from "@/lib/data/listings";
import { formatMoney } from "@/lib/domain/money";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { PricingCards } from "@/components/market/pricing-cards";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/pricing", t("pricingTitle"), t("pricingDescription"));
}

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("pricing");
  const { plans, rules, promos } = await getPlansAndRules();
  const rule = (o: string) => rules.find((r) => r.offer_type === o);
  const pct = (bp?: number) => `${((bp ?? 0) / 100).toLocaleString(locale)} %`;
  return (
    <StaticPage title={t("title")} subtitle={t("subtitle")}>
      <PricingCards plans={plans} action={(p) => <Button asChild variant={p.code === "pro" ? "primary" : "secondary"} className="w-full"><Link href="/register">{t("choose", { plan: p.name })}</Link></Button>} />
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Card><CardBody>
          <h2 className="font-semibold">{t("commissionTitle")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>{t("commissionRent", { rate: pct(rule("rent")?.rate_bp) })}</li>
            <li>{t("commissionRto", { rate: pct(rule("rent_to_own")?.rate_bp) })}</li>
            <li>{t("commissionSale", { fixed: formatMoney(rule("sale")?.fixed_cents ?? 0, locale) })}</li>
          </ul>
          <p className="mt-3 text-xs text-subtle">{t("commissionNote")}</p>
        </CardBody></Card>
        <Card><CardBody>
          <h2 className="font-semibold">{t("promoTitle")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {promos.map((p) => <li key={p.code}>{t(`promo_${p.code}` as "promo_top_week", { price: formatMoney(p.price_cents, locale) })}</li>)}
          </ul>
        </CardBody></Card>
      </div>
      <p className="mt-6 text-xs text-subtle">{t("vatNote")}</p>
    </StaticPage>
  );
}
