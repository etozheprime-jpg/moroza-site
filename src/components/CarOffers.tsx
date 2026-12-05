"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { calcBuyout } from "@/lib/calc/buyout";
import type { DealMode, ListingOffer, Segment } from "@/lib/data/types";
import type { Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries";
import { fmtMoney, money, num } from "@/lib/format";
import { BuyoutCalculator } from "./BuyoutCalculator";
import { PriceBreakdownBar } from "./PriceBreakdownBar";

const modeOrder: DealMode[] = ["rent", "rent_to_own", "sale"];

export function CarOffers({ offers, lang, t, loginHref }: { offers: ListingOffer[]; lang: Lang; t: Dict; loginHref: string }) {
  const sp = useSearchParams();
  const segments = (["taxi", "private"] as Segment[]).filter((s) => offers.some((o) => o.segment === s));
  const wantSeg = sp.get("segment") as Segment | null;
  const [segment, setSegment] = useState<Segment>(wantSeg && segments.includes(wantSeg) ? wantSeg : segments[0]);

  const forSeg = offers.filter((o) => o.segment === segment || o.mode === "sale");
  const modes = modeOrder.filter((m) => forSeg.some((o) => o.mode === m));
  const wantMode = sp.get("mode") as DealMode | null;
  const [mode, setMode] = useState<DealMode>(wantMode && modes.includes(wantMode) ? wantMode : modes[0]);
  const activeMode = modes.includes(mode) ? mode : modes[0];
  const offer = forSeg.find((o) => o.mode === activeMode)!;

  return (
    <div className="space-y-4">
      {segments.length > 1 && (
        <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-surface-2 p-1" role="tablist">
          {segments.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={segment === s} onClick={() => setSegment(s)}
              className={`rounded-[10px] px-3 py-2 text-[15px] font-medium ${segment === s ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {t.segment[s]}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5" role="tablist">
        {modes.map((m) => (
          <button key={m} type="button" role="tab" aria-selected={activeMode === m} onClick={() => setMode(m)}
            className={`rounded-full border px-3.5 py-1.5 text-[14px] ${activeMode === m ? "border-brand bg-ice text-ink" : "border-line text-text hover:border-line-strong"}`}>
            {t.mode[m]}
          </button>
        ))}
      </div>

      <OfferBlock offer={offer} lang={lang} t={t} />

      <div className="rounded-[12px] border border-line bg-surface p-5">
        <Link href={loginHref} className="btn-primary flex h-12 w-full items-center justify-center rounded-[10px] text-[16px] font-semibold">
          {t.car.apply}
        </Link>
        <p className="mt-2.5 text-center text-[13px] text-muted">{t.car.applyNote}</p>
      </div>

      {offer.fees.length > 0 && (
        <section className="rounded-[12px] border border-line bg-surface p-5" aria-labelledby="fees-title">
          <h3 id="fees-title" className="text-[16px] font-semibold text-ink">{t.car.feesTitle}</h3>
          <ul className="mt-3 divide-y divide-line text-[14px]">
            {offer.fees.map((f) => (
              <li key={f.key} className="flex justify-between gap-3 py-2">
                <span className="text-text">{t.car.fee[f.key]}</span>
                <span className="num font-medium text-ink">{fmtMoney(f.amount, lang, f.amount.cents % 100 !== 0)} {f.unit ? t.car.feeUnit[f.unit] : ""}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-muted">{t.car.feesNote}</p>
        </section>
      )}

      {offer.mode === "rent_to_own" && offer.buyout && (
        <BuyoutCalculator
          key={offer.id}
          lang={lang}
          t={t}
          defaults={{
            priceCents: offer.buyout.price.cents,
            downCents: offer.buyout.downPayment.cents,
            annualRatePct: offer.buyout.annualRatePct,
            periods: offer.buyout.periods,
            periodsPerYear: offer.period === "week" ? 52 : 12,
            insuranceCents: offer.buyout.insurancePerPeriod.cents,
            maintenanceCents: offer.buyout.maintenancePerPeriod.cents,
            platformFeeCents: offer.buyout.platformFeePerPeriod.cents,
          }}
        />
      )}
    </div>
  );
}

function OfferBlock({ offer, lang, t }: { offer: ListingOffer; lang: Lang; t: Dict }) {
  if (offer.mode === "sale") {
    return (
      <section className="rounded-[12px] border border-line bg-surface p-5">
        <p className="text-[14px] text-muted">{t.car.saleTitle}</p>
        <p className="num mt-1 text-[36px] font-semibold leading-none text-ink">{fmtMoney(offer.price, lang)}</p>
        <p className="mt-3 text-[14px] text-muted">{t.car.saleNote}</p>
      </section>
    );
  }

  const weekly = offer.period === "week";
  let first = { payment: offer.price.cents, parts: [] as { key: string; label: string; cents: number; color: string }[] };
  if (offer.mode === "rent_to_own" && offer.buyout) {
    const b = offer.buyout;
    const r = calcBuyout({
      priceCents: b.price.cents, downCents: b.downPayment.cents, annualRatePct: b.annualRatePct, periods: b.periods,
      periodsPerYear: weekly ? 52 : 12, insuranceCents: b.insurancePerPeriod.cents,
      maintenanceCents: b.maintenancePerPeriod.cents, platformFeeCents: b.platformFeePerPeriod.cents,
    });
    const row = r.schedule[0];
    first = {
      payment: r.payment,
      parts: [
        { key: "principal", label: t.calc.body, cents: row.principal, color: "var(--seg-1)" },
        { key: "interest", label: t.calc.interest, cents: row.interest, color: "var(--seg-2)" },
        { key: "insurance", label: t.calc.insurance, cents: row.insurance, color: "var(--seg-3)" },
        { key: "maintenance", label: t.calc.maintenance, cents: row.maintenance, color: "var(--seg-4)" },
        { key: "platform", label: t.calc.platformFee, cents: row.platformFee, color: "var(--seg-5)" },
      ],
    };
  }

  return (
    <section className="rounded-[12px] border border-line bg-surface p-5">
      <p className="text-[14px] text-muted">{t.car.youPay}</p>
      <p className="num mt-1 text-[36px] font-semibold leading-none text-ink">
        {money(first.payment, lang)} <span className="text-[16px] font-normal text-muted">{t.perPeriod[offer.period]}</span>
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
        <div>
          <dt className="text-muted">{offer.mode === "rent_to_own" ? t.catalog.from : t.catalog.deposit}</dt>
          <dd className="num font-medium text-ink">{offer.deposit ? fmtMoney(offer.deposit, lang) : t.catalog.noDeposit}</dd>
        </div>
        <div>
          <dt className="text-muted">{t.catalog.limit}</dt>
          <dd className="num font-medium text-ink">{offer.mileageLimitKm ? `${num(offer.mileageLimitKm, lang)} ${t.catalog.km} ${t.perPeriod[offer.period]}` : t.catalog.unlimited}</dd>
        </div>
        <div>
          <dt className="text-muted">{t.car.insuranceLabel}</dt>
          <dd className="font-medium text-ink">{t.car.insurance[offer.insurance]}</dd>
        </div>
        {offer.minTermPeriods && (
          <div>
            <dt className="text-muted">{t.car.minTerm}</dt>
            <dd className="num font-medium text-ink">{offer.minTermPeriods} {weekly ? t.catalog.weeks : t.catalog.months}</dd>
          </div>
        )}
      </dl>

      {offer.includes.length > 0 && (
        <div className="mt-5">
          <p className="text-[13px] font-medium text-muted">{t.car.includes}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {offer.includes.map((i) => (
              <li key={i} className="inline-flex items-center gap-1 rounded-full bg-money-bg px-2.5 py-1 text-[13px] text-money">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12l4 4 10-10" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {t.car.include[i]}
              </li>
            ))}
          </ul>
        </div>
      )}

      {first.parts.length > 0 && (
        <div className="mt-5 border-t border-line pt-5">
          <PriceBreakdownBar parts={first.parts} lang={lang} caption={t.car.breakdown} />
        </div>
      )}
    </section>
  );
}
