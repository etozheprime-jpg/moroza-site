import { getLocale, getTranslations } from "next-intl/server";
import { costOfTerms } from "@/lib/domain/cost";
import type { Terms } from "@/lib/domain/types";
import { formatMoney } from "@/lib/domain/money";

/** The "real cost" block. Everything comes from structured terms; the deposit is shown apart because it is refundable. */
export async function CostBreakdown({ terms, compact }: { terms: Terms; compact?: boolean }) {
  const t = await getTranslations("car");
  const tp = await getTranslations("period");
  const tc = await getTranslations("common");
  const locale = await getLocale();
  const m = (c: number) => formatMoney(c, locale);
  const c = costOfTerms(terms);
  const rows: [string, string, boolean?][] = [];
  if (terms.offer_type === "sale") {
    rows.push([t("salePrice"), m(terms.sale_price_cents ?? 0), true]);
  } else if (terms.offer_type === "rent") {
    rows.push([t("rentPrice"), `${m(terms.price_cents ?? 0)} / ${tp(terms.billing_period ?? "week")}`]);
    rows.push([t("deposit"), m(c.deposit)]);
    rows.push([t("upfront"), m(c.upfront)]);
    rows.push([t("monthlyEquivalent"), m(c.monthlyEquivalent ?? 0)]);
    rows.push([`${t("totalForMinTerm")} (${tp(`${terms.billing_period ?? "week"}Pl` as "weekPl", { count: terms.term_periods ?? 1 })})`, m(c.totalCost), true]);
  } else {
    rows.push([t("downPayment"), m(terms.down_payment_cents ?? 0)]);
    rows.push([t("installment"), `${m(terms.installment_cents ?? 0)} / ${tp(terms.installment_period ?? "week")}`]);
    rows.push([t("termCount"), String(terms.term_count ?? 0)]);
    rows.push([t("buyoutPrice"), m(terms.buyout_price_cents ?? 0)]);
    rows.push([t("deposit"), m(c.deposit)]);
    rows.push([t("upfront"), m(c.upfront)]);
    rows.push([t("totalCost"), m(c.totalCost), true]);
  }
  return (
    <dl className={compact ? "space-y-1.5 text-sm" : "space-y-2.5 text-sm"}>
      {rows.map(([k, v, strong]) => (
        <div key={k} className={strong ? "flex justify-between gap-4 border-t border-border pt-2.5 text-base font-semibold" : "flex justify-between gap-4"}>
          <dt className={strong ? "" : "text-muted"}>{k}</dt>
          <dd className="text-right tabular">{v}</dd>
        </div>
      ))}
      {terms.offer_type !== "sale" && (terms.extra_fees?.length ?? 0) > 0 ? (
        <div className="pt-1 text-xs text-subtle">
          {terms.extra_fees!.map((e) => `${e.label}: ${m(e.cents)} ${e.period === "once" ? `(${tp("once")})` : `/ ${tp(e.period)}`}`).join(" · ")}
        </div>
      ) : null}
      {!compact && terms.offer_type !== "sale" ? <p className="pt-1 text-xs text-subtle">{t("realCostHint")}</p> : null}
      {compact ? null : <span className="sr-only">{tc("total")}</span>}
    </dl>
  );
}

/** Builds Terms from a listing row (same logic as private.terms_from_listing in SQL). */
export function termsFromListing(l: {
  offer_type: Terms["offer_type"]; currency?: string | null; price_day_cents: number | null; price_week_cents: number | null; price_month_cents: number | null;
  min_term_days: number | null; deposit_cents: number; down_payment_cents: number | null; installment_cents: number | null;
  installment_period: Terms["installment_period"] | null; term_count: number | null; buyout_price_cents: number | null; residual_cents: number | null;
  sale_price_cents: number | null; mileage_limit_km_week: number | null; excess_km_cents: number | null; includes: unknown; extra_fees: unknown;
}, termWeeks?: number): Terms {
  const base: Terms = {
    offer_type: l.offer_type, currency: l.currency ?? "EUR", deposit_cents: l.deposit_cents,
    extra_fees: (l.extra_fees as Terms["extra_fees"]) ?? [], includes: (l.includes as Terms["includes"]) ?? {},
    mileage_limit_km_week: l.mileage_limit_km_week ?? undefined, excess_km_cents: l.excess_km_cents ?? undefined,
  };
  if (l.offer_type === "sale") return { ...base, sale_price_cents: l.sale_price_cents ?? 0, deposit_cents: 0 };
  if (l.offer_type === "rent_to_own") {
    return { ...base, down_payment_cents: l.down_payment_cents ?? 0, installment_cents: l.installment_cents ?? 0,
      installment_period: l.installment_period ?? "week", term_count: l.term_count ?? 1, buyout_price_cents: l.buyout_price_cents ?? 0,
      residual_cents: l.residual_cents ?? undefined };
  }
  const period = l.price_week_cents != null ? "week" : l.price_month_cents != null ? "month" : "day";
  const price = (period === "week" ? l.price_week_cents : period === "month" ? l.price_month_cents : l.price_day_cents) ?? 0;
  const minWeeks = Math.ceil((l.min_term_days ?? 28) / 7);
  const weeks = Math.max(termWeeks ?? minWeeks, Math.ceil((l.min_term_days ?? 1) / 7), 1);
  const periods = period === "week" ? weeks : period === "month" ? Math.ceil(weeks / 4.345) : weeks * 7;
  return { ...base, billing_period: period, price_cents: price, term_periods: periods };
}
