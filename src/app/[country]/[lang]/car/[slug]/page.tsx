import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeList } from "@/components/Badges";
import { CarIllustration } from "@/components/CarIllustration";
import { CarOffers } from "@/components/CarOffers";
import { TrustBreakdown, TrustRing } from "@/components/TrustScore";
import { allListings, badgesFor, headlineOffer, listingBySlug, offerPeriodicCents } from "@/lib/data/repository";
import { SITE_URL, staticLocaleParams, type Lang } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/dictionaries";
import { date, money, num } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

type Params = Promise<{ country: string; lang: Lang; slug: string }>;

export const dynamicParams = false;
export function generateStaticParams() {
  return staticLocaleParams().flatMap((p) => allListings().map((lv) => ({ ...p, slug: lv.vehicle.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country, lang, slug } = await params;
  const lv = listingBySlug(slug);
  if (!lv) return {};
  const t = getDict(lang);
  const v = lv.vehicle;
  const seg = v.tags.includes("taxi_approved") ? "taxi" : "private";
  const o = headlineOffer(lv, seg);
  const price = o ? `${money(offerPeriodicCents(o), lang)}${o.mode === "sale" ? "" : ` ${t.perPeriod[o.period]}`}` : "";
  const title = `${v.make} ${v.model} ${v.year}, ${t.fuel[v.fuel]} — ${price} | MOROZA`;
  const description = `${num(v.odometerKm, lang)} ${t.catalog.km}, ${lv.city.name[lang]}. ${lv.listing.offers.map((x) => t.mode[x.mode]).filter((x, i, a) => a.indexOf(x) === i).join(", ")}. ${t.badge.no_hidden_fees}.`;
  return pageMeta({ country, lang, path: `/car/${slug}/`, title, description });
}

export default async function CarPage({ params }: { params: Params }) {
  const { country, lang, slug } = await params;
  const lv = listingBySlug(slug);
  if (!lv) notFound();
  const t = getDict(lang);
  const base = `/${country}/${lang}`;
  const v = lv.vehicle;
  const appNames = v.rideApps.map((a) => ({ bolt: "Bolt", uber: "Uber", forus: "Forus" })[a]).join(", ");

  const specs: [string, string][] = [
    [t.car.spec.year, String(v.year)],
    [t.car.spec.odometer, `${num(v.odometerKm, lang)} ${t.catalog.km}`],
    [t.car.spec.fuel, t.fuel[v.fuel]],
    [t.car.spec.gearbox, t.gearbox[v.gearbox]],
    [t.car.spec.seats, String(v.seats)],
    [t.car.spec.consumption, v.consumption],
    [t.car.spec.city, lv.city.name[lang]],
    [t.car.spec.vin, v.vin],
    ...(appNames ? [[t.car.spec.apps, appNames] as [string, string]] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${v.make} ${v.model} ${v.year}`,
    brand: { "@type": "Brand", name: v.make },
    model: v.model,
    vehicleModelDate: String(v.year),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: v.odometerKm, unitCode: "KMT" },
    fuelType: t.fuel[v.fuel],
    url: `${SITE_URL}${base}/car/${slug}/`,
    offers: lv.listing.offers.map((o) => ({
      "@type": "Offer",
      price: (offerPeriodicCents(o) / 100).toFixed(2),
      priceCurrency: o.price.currency,
      availability: "https://schema.org/InStock",
      ...(o.mode !== "sale" ? { priceSpecification: { "@type": "UnitPriceSpecification", price: (offerPeriodicCents(o) / 100).toFixed(2), priceCurrency: o.price.currency, unitCode: o.period === "week" ? "WEE" : "MON" } } : {}),
    })),
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-[14px] text-muted">
        <Link href={`${base}/catalog/`} className="hover:text-brand">← {t.car.back}</Link>
      </nav>

      {/* mobile order: photo+title → price/apply → details; desktop: two columns */}
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_420px] lg:gap-x-8 lg:gap-y-8">
        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-1">
          <div className="flex aspect-[16/9] items-center justify-center rounded-[12px] border border-line bg-surface-2">
            <CarIllustration vehicle={v} className="w-[78%]" />
          </div>

          <div>
            <h1 className="text-[30px] font-semibold leading-tight text-ink">{v.make} {v.model}</h1>
            <p className="mt-1 text-[16px] text-muted">{v.year} · {t.fuel[v.fuel]} · <span className="num">{num(v.odometerKm, lang)}</span> {t.catalog.km} · {lv.city.name[lang]}</p>
            <div className="mt-4"><BadgeList keys={badgesFor(lv)} t={t} withWhy /></div>
          </div>
        </div>

        {/* price, terms, calculator */}
        <aside className="lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Suspense fallback={<div className="h-96 rounded-[12px] border border-line bg-surface" />}>
            <CarOffers offers={lv.listing.offers} lang={lang} t={t} loginHref={`${base}/login/?next=car/${slug}`} />
          </Suspense>
        </aside>

        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">

          <section aria-labelledby="specs-title">
            <h2 id="specs-title" className="text-[20px] font-semibold text-ink">{t.car.specs}</h2>
            <dl className="mt-4 grid grid-cols-1 rounded-[12px] border border-line bg-surface sm:grid-cols-2">
              {specs.map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line px-4 py-3 text-[15px] last:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="num text-right font-medium text-ink">{val}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="passport-title">
            <div className="flex items-center justify-between gap-4">
              <h2 id="passport-title" className="text-[20px] font-semibold text-ink">{t.car.passport}</h2>
              <TrustRing score={v.trust.score} size={44} />
            </div>
            <p className="mt-1 text-[14px] text-muted">{t.car.passportNote}</p>
            <ol className="mt-5 space-y-0 border-l-2 border-line pl-6">
              {v.events.map((e, i) => (
                <li key={i} className="relative pb-5 last:pb-0">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-surface bg-brand" aria-hidden="true" />
                  <p className="text-[13px] text-muted"><time dateTime={e.at}>{date(e.at, lang)}</time>{e.odometerKm != null && e.odometerKm > 0 && <> · <span className="num">{num(e.odometerKm, lang)}</span> {t.catalog.km}</>}</p>
                  <p className="text-[15px] text-ink">{e.note[lang]}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="fleet-title" className="rounded-[12px] border border-line bg-surface p-5">
            <h2 id="fleet-title" className="text-[13px] font-semibold uppercase tracking-wider text-muted">{t.car.fleet}</h2>
            <div className="mt-3 flex items-center gap-3">
              <TrustRing score={lv.org.trust.score} size={56} />
              <div>
                <p className="text-[18px] font-semibold text-ink">{lv.org.name}</p>
                <p className="text-[14px] text-muted">{lv.org.carsTotal} {t.car.fleetCars} · {t.car.depositReturn}: {lv.org.depositReturnDays} {t.car.days} · {t.car.response} {lv.org.avgResponseHours} {t.car.hours}</p>
              </div>
            </div>
            <h3 className="mt-5 text-[14px] font-medium text-ink">{t.car.trustWhat}</h3>
            <div className="mt-3"><TrustBreakdown trust={lv.org.trust} labels={t.car.trustKey} /></div>
          </section>
        </div>
      </div>
    </div>
  );
}
