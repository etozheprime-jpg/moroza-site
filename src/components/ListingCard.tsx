import Link from "next/link";
import { badgesFor, headlineOffer, offerPeriodicCents } from "@/lib/data/repository";
import type { DealMode, ListingView, Segment } from "@/lib/data/types";
import type { Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries";
import { money, num } from "@/lib/format";
import { CarIllustration } from "./CarIllustration";
import { BadgeList } from "./Badges";
import { TrustRing } from "./TrustScore";
import { TimeAgo } from "./TimeAgo";

export function ListingCard({
  lv, segment, mode, lang, t, href,
}: { lv: ListingView; segment: Segment; mode?: DealMode; lang: Lang; t: Dict; href: string }) {
  const offer = headlineOffer(lv, segment, mode);
  if (!offer) return null;
  const v = lv.vehicle;
  const price = offerPeriodicCents(offer);
  const isSale = offer.mode === "sale";
  const badges = badgesFor(lv).filter((b) => segment === "taxi" || b !== "taxi_allowed");

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-line bg-surface transition hover:border-line-strong hover:shadow-card"
    >
      <div className="relative flex aspect-[16/9] items-center justify-center bg-surface-2">
        <CarIllustration vehicle={v} className="w-[82%] transition duration-300 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[12px] font-medium text-text backdrop-blur">
          {t.mode[offer.mode]}
        </span>
        <span className="absolute right-3 top-3 text-[12px] text-muted">
          <TimeAgo iso={v.publishedAt} labels={t.time} fallback={t.catalog.added} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-[17px] font-semibold leading-snug text-ink">{v.make} {v.model}</h3>
          <p className="mt-0.5 text-[14px] text-muted">
            {v.year} · {t.fuel[v.fuel]} · <span className="num">{num(v.odometerKm, lang)}</span> {t.catalog.km} · {lv.city.name[lang]}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="num text-[24px] font-semibold leading-none text-ink">
              {money(price, lang)}
              {!isSale && <span className="ml-1 text-[14px] font-normal text-muted">{t.perPeriod[offer.period]}</span>}
            </p>
            <p className="mt-1.5 text-[13px] text-muted">
              {offer.mode === "rent_to_own" && offer.buyout
                ? `${t.catalog.from} ${money(offer.buyout.downPayment.cents, lang)} · ${t.catalog.buyoutIn} ${offer.buyout.periods} ${offer.period === "week" ? t.catalog.weeks : t.catalog.months}`
                : offer.mode === "rent"
                  ? `${t.catalog.deposit} ${offer.deposit ? money(offer.deposit.cents, lang) : t.catalog.noDeposit} · ${offer.mileageLimitKm ? `${num(offer.mileageLimitKm, lang)} ${t.catalog.km}${t.perPeriod[offer.period]}` : t.catalog.unlimited}`
                  : v.vinVerified ? t.badge.vin_verified : " "}
            </p>
          </div>
        </div>

        <BadgeList keys={badges} t={t} max={2} />

        <div className="mt-auto flex items-center gap-2.5 border-t border-line pt-3">
          <TrustRing score={lv.org.trust.score} size={34} />
          <div className="min-w-0 text-[13px]">
            <p className="truncate font-medium text-ink">{lv.org.name}</p>
            <p className="text-muted">{t.car.depositReturn}: {lv.org.depositReturnDays} {t.car.days}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
