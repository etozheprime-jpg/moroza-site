import { getLocale, getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { formatMoney } from "@/lib/domain/money";
import { cn } from "@/lib/cn";

type Plan = { code: string; name: string; price_cents: number; max_listings: number; max_members: number; features: unknown; extra_listing_cents: number };

export async function PricingCards({ plans, action }: { plans: Plan[]; action?: (p: Plan) => ReactNode }) {
  const t = await getTranslations("pricing");
  const locale = await getLocale();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((p) => {
        const featured = p.code === "pro";
        return (
          <div key={p.code} className={cn("flex flex-col rounded-[var(--radius-card)] border bg-surface p-6 shadow-[var(--shadow-card)]", featured ? "border-brand ring-1 ring-brand/40" : "border-border")}>
            <div className="text-sm font-semibold tracking-widest text-brand">{p.name}</div>
            <div className="mt-1 text-sm text-muted">{t(p.code as "start")}</div>
            <div className="mt-4 text-3xl font-semibold tabular">
              {p.price_cents === 0 ? t("free") : formatMoney(p.price_cents, locale)}
              {p.price_cents > 0 ? <span className="text-base font-normal text-subtle"> {t("perMonth")}</span> : null}
            </div>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {((p.features as string[]) ?? []).map((f) => (
                <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" />{t(`feature_${f}` as "feature_requests")}</li>
              ))}
              {p.extra_listing_cents > 0 ? <li className="pl-6 text-xs text-subtle">{t("extraListing", { price: formatMoney(p.extra_listing_cents, locale), count: p.max_listings })}</li> : null}
            </ul>
            {action ? <div className="mt-6">{action(p)}</div> : null}
          </div>
        );
      })}
    </div>
  );
}
