import Link from "next/link";
import type { Metadata } from "next";
import { HeroSearch } from "@/components/HeroSearch";
import { ListingCard } from "@/components/ListingCard";
import { PriceBreakdownBar } from "@/components/PriceBreakdownBar";
import { TrustRing } from "@/components/TrustScore";
import { allCities, allListings, topFleets } from "@/lib/data/repository";
import { asset, type Lang } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";

type Params = Promise<{ country: string; lang: Lang }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country, lang } = await params;
  const t = getDict(lang);
  return pageMeta({ country, lang, path: "/", title: t.meta.title, description: t.meta.description });
}

export default async function Home({ params }: { params: Params }) {
  const { country, lang } = await params;
  const t = getDict(lang);
  const base = `/${country}/${lang}`;
  const newest = [...allListings()].sort((a, b) => b.vehicle.publishedAt.localeCompare(a.vehicle.publishedAt)).slice(0, 8);
  const [first, second, third] = topFleets(3);

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative isolate overflow-hidden">
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          autoPlay muted loop playsInline preload="metadata" poster={asset("/media/hero-poster.jpg")} aria-hidden="true"
        >
          <source src={asset("/media/hero-mobile.mp4")} media="(max-width: 640px)" type="video/mp4" />
          <source src={asset("/media/hero.mp4")} type="video/mp4" />
        </video>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(11_18_32/0.55)_0%,rgb(11_18_32/0.65)_60%,var(--bg)_100%)]" />
        <div className="mx-auto flex min-h-[78svh] max-w-[1200px] flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
          <p className="mb-4 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[13px] font-medium text-white/90 backdrop-blur">
            {t.home.eyebrow}
          </p>
          <h1 className="max-w-[820px] text-balance text-[34px] font-semibold leading-[1.1] tracking-[-0.01em] text-white sm:text-[48px]">
            {t.home.title}
          </h1>
          <p className="mt-5 max-w-[640px] text-pretty text-[17px] leading-relaxed text-white/85">{t.home.subtitle}</p>
          <div className="mt-8 w-full">
            <HeroSearch base={base} lang={lang} t={t} cities={allCities()} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- new listings (one row) */}
      <section className="mx-auto max-w-[1200px] px-4 pt-14 sm:px-6" aria-labelledby="new-title">
        <div className="flex items-end justify-between gap-4">
          <h2 id="new-title" className="text-[26px] font-semibold text-ink">{t.home.newCars}</h2>
          <Link href={`${base}/catalog/`} className="text-[15px] font-medium text-brand hover:underline">{t.home.seeAll} →</Link>
        </div>
        <div className="scroll-row -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          {newest.map((lv) => {
            const segment = lv.vehicle.tags.includes("taxi_approved") ? "taxi" : "private";
            return (
              <div key={lv.listing.id} className="w-[290px] shrink-0">
                <ListingCard lv={lv} segment={segment} lang={lang} t={t} href={`${base}/car/${lv.vehicle.slug}/?segment=${segment}`} />
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- how transparency works */}
      <section className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6" aria-labelledby="how-title">
        <h2 id="how-title" className="text-[26px] font-semibold text-ink">{t.home.howTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {t.home.how.map((s, i) => (
            <div key={s.t} className="rounded-[12px] border border-line bg-surface p-6">
              <span className="num inline-flex h-8 w-8 items-center justify-center rounded-full bg-ice text-[14px] font-semibold text-brand">{i + 1}</span>
              <h3 className="mt-4 text-[18px] font-semibold text-ink">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-[12px] border border-line bg-surface p-6">
          <PriceBreakdownBar
            lang={lang}
            caption={`${t.car.breakdown} · Toyota Prius 2019 · ${t.mode.rent_to_own}`}
            parts={[
              { key: "body", label: t.calc.body, cents: 7_692, color: "var(--seg-1)" },
              { key: "interest", label: t.calc.interest, cents: 966, color: "var(--seg-2)" },
              { key: "insurance", label: t.calc.insurance, cents: 1_500, color: "var(--seg-3)" },
              { key: "maintenance", label: t.calc.maintenance, cents: 1_000, color: "var(--seg-4)" },
            ]}
          />
        </div>
      </section>

      {/* ---------------------------------------------------------- top fleets: best in the centre, locked on the sides */}
      <section className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6" aria-labelledby="fleets-title">
        <h2 id="fleets-title" className="text-[26px] font-semibold text-ink">{t.home.fleetsTitle}</h2>
        <p className="mt-2 max-w-[680px] text-[15px] text-muted">{t.home.fleetsNote}</p>
        <div className="scroll-row -mx-4 mt-8 flex items-stretch gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:justify-center">
          <LockedFleet label={t.home.lockedFleet} />
          {[second, first, third].filter(Boolean).map((o) => (
            <div key={o.id} className={`w-[260px] shrink-0 rounded-[12px] border bg-surface p-5 ${o.id === first.id ? "border-brand shadow-card lg:scale-[1.04]" : "border-line"}`}>
              <div className="flex items-center gap-3">
                <TrustRing score={o.trust.score} size={52} />
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-semibold text-ink">{o.name}</p>
                  <p className="text-[13px] text-muted">{allCities().find((c) => c.id === o.cityId)?.name[lang]} · {o.carsTotal} {t.car.fleetCars}</p>
                </div>
              </div>
              <dl className="mt-4 space-y-1.5 text-[14px]">
                <div className="flex justify-between"><dt className="text-muted">{t.car.depositReturn}</dt><dd className="num text-ink">{o.depositReturnDays} {t.car.days}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">{t.car.response}</dt><dd className="num text-ink">{o.avgResponseHours} {t.car.hours}</dd></div>
              </dl>
              {o.founding && <p className="mt-3 inline-flex rounded-full bg-ice px-2.5 py-1 text-[12px] font-medium text-brand">{t.car.founding}</p>}
            </div>
          ))}
          <LockedFleet label={t.home.lockedFleet} />
        </div>
      </section>

      {/* ---------------------------------------------------------- fleets & investors */}
      <section className="mx-auto grid max-w-[1200px] gap-4 px-4 pt-20 sm:px-6 md:grid-cols-2">
        <div id="fleets" className="scroll-mt-24 rounded-[12px] border border-line bg-surface p-7">
          <h2 className="text-[22px] font-semibold text-ink">{t.home.forFleetsTitle}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.home.forFleets}</p>
          <Link href={`${base}/login/?role=fleet`} className="btn-primary mt-6 inline-flex h-11 items-center rounded-[10px] px-5 text-[15px] font-semibold">
            {t.home.forFleetsCta}
          </Link>
        </div>
        <div id="investors" className="scroll-mt-24 rounded-[12px] border border-line bg-surface p-7">
          <h2 className="text-[22px] font-semibold text-ink">{t.home.forInvestorsTitle}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.home.forInvestors}</p>
          <Link href={`${base}/login/?role=investor`} className="mt-6 inline-flex h-11 items-center rounded-[10px] border border-line-strong px-5 text-[15px] font-semibold text-ink hover:bg-surface-2">
            {t.home.forInvestorsCta}
          </Link>
        </div>
      </section>
    </>
  );
}

function LockedFleet({ label }: { label: string }) {
  return (
    <div className="relative w-[220px] shrink-0 overflow-hidden rounded-[12px] border border-line bg-surface p-5" aria-label={label}>
      <div className="select-none blur-[5px]" aria-hidden="true">
        <div className="flex items-center gap-3">
          <span className="h-[52px] w-[52px] rounded-full bg-surface-2" />
          <div className="space-y-2"><span className="block h-3 w-24 rounded bg-surface-2" /><span className="block h-3 w-16 rounded bg-surface-2" /></div>
        </div>
        <div className="mt-5 space-y-2"><span className="block h-3 w-full rounded bg-surface-2" /><span className="block h-3 w-3/4 rounded bg-surface-2" /></div>
      </div>
      <span className="absolute inset-0 flex items-center justify-center text-[13px] font-medium text-muted">
        <svg viewBox="0 0 24 24" className="mr-1.5 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {label}
      </span>
    </div>
  );
}
