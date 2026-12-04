import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n";
import { carName, getAllCarSlugs, getCar, getFleet, getSimilar } from "@/lib/data";
import { SITE_URL, href, jsonLd, pageMeta } from "@/lib/site";
import { eur, isWeekly, num } from "@/lib/format";
import { CarArt } from "@/components/CarArt";
import { CarCard, Price } from "@/components/CarCard";
import { Breadcrumbs } from "@/components/Bits";

export async function generateStaticParams() {
  const slugs = await getAllCarSlugs();
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/car/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const car = await getCar(slug);
  if (!hasLocale(lang) || !car) return {};
  const t = getDict(lang);
  const price = `${eur(lang, car.price)}${isWeekly(car) ? t.common.perWeek : ""}`;
  const title = `${carName(car)} ${car.year}, ${t.deal[car.deal].toLowerCase()} ${price}`;
  const desc = `${carName(car)} ${car.year}, ${t.fuel[car.fuel].toLowerCase()}, ${num(lang, car.mileage)} km · ${t.deal[car.deal]}: ${price} · ${t.car.ready} · ${t.common.city}`;
  return pageMeta(lang, `/car/${slug}`, title, desc);
}

export default async function CarPage({ params }: PageProps<"/[lang]/car/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const car = await getCar(slug);
  if (!car) notFound();
  const t = getDict(lang);
  const [fleet, similar] = await Promise.all([getFleet(car.fleet), getSimilar(car)]);
  const name = carName(car);
  const yes = (b: boolean) => (b ? t.car.included : t.car.notIncluded);
  const terms: [string, string][] = isWeekly(car)
    ? [
        [t.car.deposit, eur(lang, car.deposit)],
        [t.car.minTerm, `${car.termWeeks} ${t.car.weeks}`],
        [t.car.kmLimit, car.kmLimit ? `${num(lang, car.kmLimit)} ${t.common.km}${t.common.perWeek}` : t.car.unlimited],
        [t.car.insurance, yes(car.insurance)],
        [t.car.service, yes(car.service)],
        ...(car.deal === "rto" ? [[t.car.total, eur(lang, car.price * car.termWeeks)] as [string, string]] : []),
      ]
    : [];
  const specs: [string, string][] = [
    [t.common.year, String(car.year)],
    [t.common.mileage, `${num(lang, car.mileage)} ${t.common.km}`],
    [t.common.fuel, t.fuel[car.fuel]],
    [t.car.gearbox, t.car.auto],
    [t.car.seats, String(car.seats)],
  ];
  const url = `${SITE_URL}${href(lang, `/car/${slug}`)}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    name: `${name} ${car.year}`,
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    vehicleModelDate: String(car.year),
    fuelType: t.fuel[car.fuel],
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileage, unitCode: "KMT" },
    vehicleSeatingCapacity: car.seats,
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "EUR",
      price: car.price,
      availability: "https://schema.org/InStock",
      businessFunction: car.deal === "buy" ? "http://purl.org/goodrelations/v1#Sell" : "http://purl.org/goodrelations/v1#LeaseOut",
      ...(isWeekly(car) ? { priceSpecification: { "@type": "UnitPriceSpecification", price: car.price, priceCurrency: "EUR", unitCode: "WEE" } } : {}),
      seller: fleet ? { "@type": "AutoDealer", name: fleet.name, address: fleet.address } : undefined,
    },
  };
  return (
    <section className="section section-tight">
      <div className="wrap">
        <Breadcrumbs items={[["MOROZA", href(lang)], [t.deal[car.deal], href(lang, car.deal === "rto" ? "/rent-to-own" : `/${car.deal}`)], [name, href(lang, `/car/${slug}`)]]} />
        <div className="detail">
          <div className="detail-main">
            <div className="detail-pic">
              <CarArt color={car.color} label={`${name} ${car.year}`} />
              {car.top && <span className="badge-top">TOP</span>}
            </div>
            <div className="detail-title">
              <div>
                <h1>{name} <span className="muted">{car.year}</span></h1>
                <ul className="specs-inline">
                  <li className={`deal-${car.deal}`}>{t.deal[car.deal]}</li>
                  <li>✓ {t.car.ready}</li>
                </ul>
              </div>
              <Price car={car} lang={lang} t={t} big />
            </div>
            {terms.length > 0 && (
              <div className="panel">
                <h2 className="h3">{t.car.conditions}</h2>
                <dl className="kv">{terms.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
            )}
            <div className="panel">
              <h2 className="h3">{t.car.specs}</h2>
              <dl className="kv">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
          </div>
          <aside className="detail-side">
            <div className="panel sticky">
              <Price car={car} lang={lang} t={t} big />
              <Link href={href(lang, `/apply/${slug}`)} className="btn btn-primary btn-block">{t.car.apply}</Link>
              <p className="muted small">{t.car.applyNote}</p>
              {fleet && (
                <Link href={href(lang, `/fleet/${fleet.slug}`)} className="fleet-mini">
                  <span className="avatar">{fleet.name[0]}</span>
                  <span>
                    <b>{fleet.name}</b> {fleet.verified && <span className="verified">✓ {t.common.verified}</span>}
                    <span className="muted small d-block">★ {fleet.rating.toFixed(1)} · {fleet.reviews} {t.common.reviews} · {t.car.replies} {fleet.replyHours} h</span>
                  </span>
                </Link>
              )}
            </div>
          </aside>
        </div>
        {similar.length > 0 && (
          <div className="similar">
            <h2>{t.car.similar}</h2>
            <div className="grid-cars">{similar.map((c) => <CarCard key={c.slug} car={c} lang={lang} t={t} />)}</div>
          </div>
        )}
      </div>
      <div className="mobile-cta">
        <Price car={car} lang={lang} t={t} />
        <Link href={href(lang, `/apply/${slug}`)} className="btn btn-primary">{t.car.apply}</Link>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </section>
  );
}
