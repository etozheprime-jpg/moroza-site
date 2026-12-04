import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n";
import { allFleets, getFleet, getFleetCars } from "@/lib/data";
import { SITE_URL, href, jsonLd, pageMeta } from "@/lib/site";
import { CarCard } from "@/components/CarCard";
import { Breadcrumbs } from "@/components/Bits";

export async function generateStaticParams() {
  const fleets = await allFleets();
  return locales.flatMap((lang) => fleets.map((f) => ({ lang, slug: f.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/fleet/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const f = await getFleet(slug);
  if (!hasLocale(lang) || !f) return {};
  return pageMeta(lang, `/fleet/${slug}`, `${f.name}: ${getDict(lang).fleet.carsH.toLowerCase()}`, f.about[lang]);
}

export default async function FleetPage({ params }: PageProps<"/[lang]/fleet/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const f = await getFleet(slug);
  if (!f) notFound();
  const t = getDict(lang);
  const cars = await getFleetCars(slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: f.name,
    url: `${SITE_URL}${href(lang, `/fleet/${slug}`)}`,
    address: { "@type": "PostalAddress", streetAddress: f.address, addressLocality: "Vilnius", addressCountry: "LT" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: f.rating, reviewCount: f.reviews },
  };
  return (
    <>
      <section className="hero hero-sm">
        <div className="wrap">
          <Breadcrumbs items={[["MOROZA", href(lang)], [f.name, href(lang, `/fleet/${slug}`)]]} />
          <div className="fleet-head">
            <span className="avatar avatar-lg">{f.name[0]}</span>
            <div>
              <h1>{f.name} {f.verified && <span className="verified">✓ {t.common.verified}</span>}</h1>
              <p className="lead">{f.about[lang]}</p>
              <p className="small on-dark-muted">{t.fleet.address}: {f.address}</p>
            </div>
          </div>
          <dl className="hero-stats">
            <div><dt>★ {f.rating.toFixed(1)}</dt><dd>{f.reviews} {t.common.reviews}</dd></div>
            <div><dt>{f.carsCount}</dt><dd>{t.fleet.cars}</dd></div>
            <div><dt>{f.replyHours} h</dt><dd>{t.fleet.replies}</dd></div>
            <div><dt>{f.since}</dt><dd>{t.fleet.since}</dd></div>
          </dl>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>{t.fleet.carsH}</h2>
          <div className="grid-cars">{cars.map((c) => <CarCard key={c.slug} car={c} lang={lang} t={t} />)}</div>
          <p className="muted small note-sample">{t.common.sample}</p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
