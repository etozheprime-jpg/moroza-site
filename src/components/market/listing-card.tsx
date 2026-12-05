import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { BadgeCheck, Fuel, Gauge, MapPin, Settings2, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PublicListing } from "@/lib/data/listings";
import { formatMoney } from "@/lib/domain/money";
import { listingSlug } from "@/lib/domain/slug";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { CompareToggle } from "./compare";

export function cityName(l: { city_en?: string | null; city_lt?: string | null; city_ru?: string | null }, locale: string) {
  return (locale === "lt" ? l.city_lt : locale === "ru" ? l.city_ru : l.city_en) ?? "";
}

export async function ListingCard({ l, priority }: { l: PublicListing; priority?: boolean }) {
  const t = await getTranslations();
  const locale = await getLocale();
  const m = (c: number | null | undefined) => formatMoney(c, locale);
  const headline =
    l.offer_type === "sale" ? { value: m(l.sale_price_cents), unit: "" }
    : l.offer_type === "rent_to_own" ? { value: m(l.installment_cents), unit: t(`common.per${l.installment_period === "month" ? "Month" : l.installment_period === "day" ? "Day" : "Week"}`) }
    : l.price_week_cents != null ? { value: m(l.price_week_cents), unit: t("common.perWeek") }
    : l.price_month_cents != null ? { value: m(l.price_month_cents), unit: t("common.perMonth") }
    : { value: m(l.price_day_cents), unit: t("common.perDay") };
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border bg-surface shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]", l.is_highlighted ? "border-brand/50 ring-1 ring-brand/30" : "border-border")}>
      <Link href={{ pathname: "/cars/[slug]", params: { slug: listingSlug({ id: l.id!, title: l.title! }) } }} className="absolute inset-0 z-10" aria-label={l.title ?? ""} />
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        {l.cover_url ? (
          <Image src={l.cover_url} alt={l.title ?? ""} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" priority={priority} />
        ) : null}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone="ink">{t(`offer.${l.offer_type}`)}</Badge>
          {l.is_promoted ? <Badge tone="brand"><Sparkles className="size-3" />{t("catalog.promoted")}</Badge> : null}
          {l.is_demo ? <Badge className="bg-surface/90 text-muted">{t("common.demoTag")}</Badge> : null}
        </div>
        <div className="absolute right-3 top-3 z-20"><CompareToggle id={l.id!} /></div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-snug">{l.make} {l.model}</h3>
          <span className="text-sm text-subtle tabular">{l.year}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><Fuel className="size-3.5" />{t(`fuel.${l.fuel}`)}</span>
          <span className="inline-flex items-center gap-1"><Settings2 className="size-3.5" />{t(`gearbox.${l.gearbox}`)}</span>
          <span className="inline-flex items-center gap-1 tabular"><Gauge className="size-3.5" />{new Intl.NumberFormat(locale).format(l.mileage_km ?? 0)} km</span>
          <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{cityName(l, locale)}</span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="text-xl font-semibold tabular">{headline.value}<span className="ml-1 text-sm font-normal text-subtle">{headline.unit}</span></div>
            {l.offer_type !== "sale" ? (
              <div className="mt-0.5 text-xs text-muted tabular">{t("catalog.monthlyCost")} {m(l.monthly_cost_cents)} · {t("catalog.deposit")} {m(l.deposit_cents)}</div>
            ) : (
              <div className="mt-0.5 text-xs text-muted">{l.org_name ?? t("catalog.privateSeller")}</div>
            )}
          </div>
        </div>
        {l.offer_type !== "sale" ? (
          <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted">
            {l.org_status === "verified" ? <BadgeCheck className="size-4 text-brand" /> : null}
            <span className="truncate">{l.org_name ?? t("catalog.privateSeller")}</span>
            <span className="ml-auto shrink-0 tabular">{t("catalog.upfront")}: {m(l.upfront_cents)}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
}
