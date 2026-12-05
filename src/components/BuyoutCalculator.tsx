"use client";

import { useMemo, useState } from "react";
import { calcBuyout, ownedShare } from "@/lib/calc/buyout";
import type { Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries";
import { money } from "@/lib/format";
import { PriceBreakdownBar } from "./PriceBreakdownBar";

export interface BuyoutDefaults {
  priceCents: number;
  downCents: number;
  annualRatePct: number;
  periods: number;
  periodsPerYear: 52 | 12;
  insuranceCents: number;
  maintenanceCents: number;
  platformFeeCents: number;
}

// The rate, insurance and maintenance come from the fleet's offer and are not
// editable by the client; down payment and term can be explored.
export function BuyoutCalculator({ defaults, lang, t }: { defaults: BuyoutDefaults; lang: Lang; t: Dict }) {
  const weekly = defaults.periodsPerYear === 52;
  const termOptions = weekly ? [52, 78, 104, 156] : [12, 24, 36, 48, 60];
  const [down, setDown] = useState(defaults.downCents);
  const [periods, setPeriods] = useState(defaults.periods);

  const r = useMemo(() => calcBuyout({ ...defaults, downCents: down, periods }), [defaults, down, periods]);
  const unit = weekly ? t.catalog.weeks : t.catalog.months;
  const minDown = Math.round(defaults.priceCents * 0.05 / 10000) * 10000;
  const maxDown = Math.round(defaults.priceCents * 0.5 / 10000) * 10000;

  return (
    <section aria-labelledby="calc-title" className="rounded-[12px] border border-line bg-surface p-5">
      <h3 id="calc-title" className="text-[17px] font-semibold text-ink">{t.calc.title}</h3>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="flex justify-between text-[14px] text-muted">
            {t.calc.down} <span className="num font-medium text-ink">{money(down, lang)}</span>
          </span>
          <input
            type="range" min={minDown} max={maxDown} step={10000} value={down}
            onChange={(e) => setDown(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <div>
          <span className="text-[14px] text-muted">{t.calc.term}</span>
          <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={t.calc.term}>
            {termOptions.map((n) => (
              <button
                key={n} type="button" role="radio" aria-checked={n === periods} onClick={() => setPeriods(n)}
                className={`num rounded-[8px] border px-3 py-1.5 text-[14px] ${n === periods ? "border-brand bg-ice text-ink" : "border-line text-text hover:border-line-strong"}`}
              >
                {n} {unit}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line pt-5">
        <span className="text-[14px] text-muted">{t.calc.payment}</span>
        <span className="num text-[32px] font-semibold leading-none text-ink">{money(r.payment, lang)}</span>
        <span className="text-[14px] text-muted">{weekly ? t.calc.perWeek : t.calc.perMonth} · {t.calc.rate} {defaults.annualRatePct}%</span>
      </div>

      <div className="mt-5">
        <PriceBreakdownBar
          lang={lang}
          caption={`${t.calc.total}: ${money(r.totals.grand, lang)}`}
          parts={[
            { key: "body", label: t.calc.body, cents: r.totals.body + r.totals.down, color: "var(--seg-1)" },
            { key: "interest", label: t.calc.interest, cents: r.totals.interest, color: "var(--seg-2)" },
            { key: "insurance", label: t.calc.insurance, cents: r.totals.insurance, color: "var(--seg-3)" },
            { key: "maintenance", label: t.calc.maintenance, cents: r.totals.maintenance, color: "var(--seg-4)" },
            { key: "platform", label: t.calc.platformFee, cents: r.totals.platformFee, color: "var(--seg-5)" },
          ]}
        />
        <p className="mt-3 text-[13px] text-muted">{t.calc.totalNote}</p>
        <p className="mt-2 text-[14px] text-text">
          {t.calc.owned}: <span className="num font-semibold text-ink">{Math.round(ownedShare(r, Math.floor(periods / 2)) * 100)}%</span>
        </p>
      </div>
    </section>
  );
}
