import { getLocale, getTranslations } from "next-intl/server";
import { Check, X } from "lucide-react";
import type { Terms } from "@/lib/domain/types";
import { formatMoney } from "@/lib/domain/money";
import { diffTerms } from "@/lib/domain/cost";
import { CostBreakdown } from "@/components/market/cost-breakdown";

const LABEL: Partial<Record<keyof Terms, string>> = {
  price_cents: "car.rentPrice", term_periods: "car.minTerm", deposit_cents: "car.deposit", down_payment_cents: "car.downPayment",
  installment_cents: "car.installment", term_count: "car.termCount", buyout_price_cents: "car.buyoutPrice", residual_cents: "car.residual",
  sale_price_cents: "car.salePrice", mileage_limit_km_week: "car.mileageLimit", excess_km_cents: "listings.form.excessKm",
  extra_fees: "car.extras", includes: "car.includes", deposit_return_terms: "car.depositReturn", return_terms: "car.returnTerms",
  start_date: "deal.startDate", billing_period: "listings.form.installmentPeriod", installment_period: "listings.form.installmentPeriod",
};

export async function TermsView({ terms }: { terms: Terms }) {
  const t = await getTranslations();
  const inc = terms.includes ?? {};
  return (
    <div className="space-y-4">
      <CostBreakdown terms={terms} compact />
      {terms.offer_type !== "sale" ? (
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <ul className="space-y-1">
            {(["commercial_insurance", "maintenance", "tyres", "roadside"] as const).map((k) => (
              <li key={k} className="flex items-center gap-2">{inc[k] ? <Check className="size-3.5 text-ok" /> : <X className="size-3.5 text-subtle" />}<span className={inc[k] ? "" : "text-muted"}>{t(`includes.${k}`)}</span></li>
            ))}
          </ul>
          <div className="space-y-1 text-muted">
            {terms.mileage_limit_km_week ? <div>{t("car.mileageLimit")}: {terms.mileage_limit_km_week} km / {t("period.week")}</div> : <div>{t("car.mileageLimit")}: {t("car.unlimited")}</div>}
            {terms.start_date ? <div>{t("deal.startDate")}: {terms.start_date}</div> : null}
          </div>
        </div>
      ) : null}
      {terms.deposit_return_terms ? <p className="text-xs text-muted"><span className="font-medium text-ink">{t("car.depositReturn")}:</span> {terms.deposit_return_terms}</p> : null}
      {terms.return_terms ? <p className="text-xs text-muted"><span className="font-medium text-ink">{t("car.returnTerms")}:</span> {terms.return_terms}</p> : null}
    </div>
  );
}

export async function TermsDiff({ from, to }: { from: Terms; to: Terms }) {
  const t = await getTranslations();
  const locale = await getLocale();
  const changes = diffTerms(from, to);
  const show = (k: keyof Terms, v: unknown): string => {
    if (v == null) return "—";
    if (k.endsWith("_cents") && typeof v === "number") return formatMoney(v, locale);
    if (k === "extra_fees") return (v as Terms["extra_fees"])!.map((e) => `${e.label} ${formatMoney(e.cents, locale)}/${t(`period.${e.period}`)}`).join(", ") || "—";
    if (k === "includes") return Object.entries(v as Record<string, boolean>).filter(([, x]) => x).map(([key]) => t(`includes.${key as "tyres"}`)).join(", ") || "—";
    if (k === "billing_period" || k === "installment_period") return t(`period.${v as "week"}`);
    return String(v);
  };
  if (!changes.length) return null;
  return (
    <div className="rounded-xl border border-warn/30 bg-warn-soft/50 p-3">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-warn">{t("deal.whatChanged")}</div>
      <ul className="space-y-1.5 text-sm">
        {changes.filter((c) => LABEL[c.key]).map((c) => (
          <li key={c.key} className="grid grid-cols-[1fr_auto] gap-x-3">
            <span className="text-muted">{t(LABEL[c.key] as "car.deposit")}</span>
            <span className="text-right tabular"><s className="text-subtle">{show(c.key, c.from)}</s> → <b>{show(c.key, c.to)}</b></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
