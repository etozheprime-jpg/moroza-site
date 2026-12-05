import type { BillingPeriod, ExtraFee, Terms } from "./types";

const WEEKS_PER_MONTH = 52 / 12;

export function periodToMonth(cents: number, period: BillingPeriod) {
  if (period === "month") return cents;
  if (period === "week") return Math.round(cents * WEEKS_PER_MONTH);
  return cents * 30;
}

export function extrasSum(extras: ExtraFee[] | undefined, period: ExtraFee["period"]) {
  return (extras ?? []).filter((e) => e.period === period).reduce((s, e) => s + e.cents, 0);
}

export function extrasMonthly(extras: ExtraFee[] | undefined) {
  return extrasSum(extras, "month") + Math.round(extrasSum(extras, "week") * WEEKS_PER_MONTH);
}

export function periodDays(period: BillingPeriod) {
  return period === "week" ? 7 : period === "month" ? 30 : 1;
}

export type CostBreakdown = {
  upfront: number; // due on day one (incl. refundable deposit)
  deposit: number; // refundable, not part of the real cost
  perPeriod: number; // regular payment incl. recurring extras, in the deal's billing period
  period: BillingPeriod | null;
  periods: number;
  monthlyEquivalent: number | null;
  recurringExtrasTotal: number;
  onceExtrasTotal: number;
  totalCost: number; // everything you pay over the term, excluding the refundable deposit
  totalWithDeposit: number;
  buyout: number;
};

/** Real cost of a set of terms. Deposit is shown separately because it is refundable. */
export function costOfTerms(t: Terms): CostBreakdown {
  const deposit = t.deposit_cents ?? 0;
  const extras = t.extra_fees ?? [];
  const once = extrasSum(extras, "once");
  if (t.offer_type === "sale") {
    const price = t.sale_price_cents ?? 0;
    return {
      upfront: price + once, deposit: 0, perPeriod: 0, period: null, periods: 0, monthlyEquivalent: null,
      recurringExtrasTotal: 0, onceExtrasTotal: once, totalCost: price + once, totalWithDeposit: price + once, buyout: 0,
    };
  }
  const period = (t.offer_type === "rent" ? t.billing_period : t.installment_period) ?? "week";
  const base = (t.offer_type === "rent" ? t.price_cents : t.installment_cents) ?? 0;
  const periods = (t.offer_type === "rent" ? t.term_periods : t.term_count) ?? 1;
  const days = periods * periodDays(period);
  const recurringMonthly = extrasMonthly(extras);
  const recurringExtrasTotal = Math.round(recurringMonthly * (days / 30));
  const perPeriodExtras = Math.round((recurringMonthly * periodDays(period)) / 30);
  const down = t.offer_type === "rent_to_own" ? t.down_payment_cents ?? 0 : 0;
  const buyout = t.offer_type === "rent_to_own" ? t.buyout_price_cents ?? 0 : 0;
  const totalCost = down + base * periods + buyout + once + recurringExtrasTotal;
  return {
    upfront: deposit + down + base + once,
    deposit,
    perPeriod: base + perPeriodExtras,
    period,
    periods,
    monthlyEquivalent: periodToMonth(base, period) + recurringMonthly,
    recurringExtrasTotal,
    onceExtrasTotal: once,
    totalCost,
    totalWithDeposit: totalCost + deposit,
    buyout,
  };
}

/** Field-by-field differences between two term versions, for the "what changed" view. */
export function diffTerms(a: Terms, b: Terms) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Terms>;
  const changed: { key: keyof Terms; from: unknown; to: unknown }[] = [];
  for (const k of keys) {
    if (JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null)) changed.push({ key: k, from: a[k], to: b[k] });
  }
  return changed;
}
