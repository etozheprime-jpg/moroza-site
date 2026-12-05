import Image from "next/image";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Car, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { canManage, getActiveOrg } from "@/lib/data/org";
import { getManagedListings } from "@/lib/data/manage";
import { getPlansAndRules } from "@/lib/data/listings";
import { formatMoney } from "@/lib/domain/money";
import { Button } from "@/components/ui/button";
import { Badge, type Tone } from "@/components/ui/badge";
import { EmptyState, PageHeader, StatCard, Notice } from "@/components/ui/misc";
import { ListingRowActions } from "@/components/app/listing-row-actions";

const TONE: Record<string, Tone> = { draft: "neutral", pending: "warn", approved: "ok", rejected: "bad", archived: "neutral" };

export default async function ListingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const org = await getActiveOrg(s);
  const manage = org ? canManage(org.role) : true;
  const items = await getManagedListings(org ? { orgId: org.org_id } : { ownerId: s.userId });
  const { promos, plans } = await getPlansAndRules();
  const plan = org ? plans.find((p) => p.code === org.org.plan_code) : null;
  const live = items.filter((l) => l.status === "approved" || l.status === "pending").length;
  const lc = await getLocale();
  const promoLabels = promos.map((p) => ({ code: p.code, label: t(`pricing.promo_${p.code}` as "pricing.promo_top_week", { price: formatMoney(p.price_cents, lc) }) }));
  return (
    <div className="space-y-6">
      <PageHeader title={org ? t("fleet.carsTitle") : t("seller.title")} subtitle={org?.org.name}
        actions={manage ? <Button asChild><Link href="/app/listings/new"><Plus className="size-4" />{t("listings.new")}</Link></Button> : null} />
      {!manage ? <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice> : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("seller.stats.listings")} value={items.filter((l) => l.status === "approved").length} hint={plan ? t("fleet.planUsage", { used: live, max: plan.max_listings }) : undefined} />
        <StatCard label={t("seller.stats.views")} value={items.reduce((a, l) => a + l.views, 0)} />
        <StatCard label={t("seller.stats.requests")} value={items.reduce((a, l) => a + l.requests, 0)} />
        <StatCard label={t("fleet.stats.inRent")} value={items.filter((l) => l.activeDeal).length} />
      </div>
      {items.length === 0 ? (
        <EmptyState icon={<Car className="size-6" />} title={t("listings.empty")} text={t("listings.emptyText")} action={manage ? <Button asChild><Link href="/app/listings/new">{t("listings.new")}</Link></Button> : null} />
      ) : (
        <ul className="space-y-3">
          {items.map((l) => {
            const photo = [...(l.photos ?? [])].sort((a, b) => a.position - b.position)[0]?.url;
            const price = l.offer_type === "sale" ? l.sale_price_cents : l.offer_type === "rent_to_own" ? l.installment_cents : l.price_week_cents;
            return (
              <li key={l.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
                <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-surface-2">{photo ? <Image src={photo} alt="" fill sizes="128px" className="object-cover" /> : null}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={{ pathname: "/app/listings/[id]", params: { id: l.id } }} className="font-medium hover:text-brand">{l.title}</Link>
                    <Badge tone={TONE[l.status]}>{t(`listings.status.${l.status}`)}</Badge>
                    <Badge>{t(`offer.${l.offer_type}`)}</Badge>
                    {l.activeDeal ? <Badge tone="ok">{t("fleet.stats.inRent")}</Badge> : null}
                  </div>
                  <div className="mt-1 text-sm text-muted tabular">{formatMoney(price, locale)} · {t("listings.views", { count: l.views })} · {t("listings.requests", { count: l.requests })}</div>
                  {l.status === "rejected" && l.rejected_reason ? <div className="mt-1 text-xs text-bad">{t("listings.rejectedReason", { reason: l.rejected_reason })}</div> : null}
                </div>
                <div className="flex gap-1">
                  {manage ? <Button asChild size="sm" variant="secondary"><Link href={{ pathname: "/app/listings/[id]", params: { id: l.id } }}>{t("common.edit")}</Link></Button> : null}
                  <ListingRowActions id={l.id} status={l.status} products={promoLabels} canManage={manage} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
