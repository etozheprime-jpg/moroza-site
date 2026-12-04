import Link from "next/link";
import type { Deal } from "@/lib/data";
import { allFleets, carName, getCars, parseFilters } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { SITE_URL, href, jsonLd } from "@/lib/site";
import { CarCard } from "./CarCard";
import { Filters } from "./Filters";
import { Breadcrumbs } from "./Bits";

type Props = { lang: Locale; t: Dict; deal?: Deal; path: string; h1: string; intro?: string; sp: Record<string, string | string[] | undefined> };

export async function Listing({ lang, t, deal, path, h1, intro, sp }: Props) {
  const f = parseFilters(sp);
  if (deal) f.deal = deal;
  const [cars, fleets] = await Promise.all([getCars(f), allFleets()]);
  const fleetBy = Object.fromEntries(fleets.map((x) => [x.slug, x]));
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: h1,
    numberOfItems: cars.length,
    itemListElement: cars.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${href(lang, `/car/${c.slug}`)}`, name: carName(c) })),
  };
  return (
    <section className="section section-tight">
      <div className="wrap">
        <Breadcrumbs items={[["MOROZA", href(lang)], [h1, href(lang, path)]]} />
        <div className="list-head">
          <h1>{h1}</h1>
          {intro && <p className="lead muted">{intro}</p>}
        </div>
        {deal && (
          <nav className="tabs" aria-label={t.common.deal}>
            {([["rent", "/rent"], ["rto", "/rent-to-own"], ["buy", "/buy"]] as const).map(([d, p]) => (
              <Link key={d} href={href(lang, p)} aria-current={d === deal ? "page" : undefined}>{t.deal[d]}</Link>
            ))}
            <Link href={href(lang, "/cars")}>{t.deal.all}</Link>
          </nav>
        )}
        <Filters t={t} f={f} lockDeal={!!deal} />
        <p className="found" aria-live="polite">{t.cars.found}: <b>{cars.length}</b></p>
        {cars.length ? (
          <div className="grid-cars">
            {cars.map((c) => <CarCard key={c.slug} car={c} fleet={fleetBy[c.fleet]} lang={lang} t={t} />)}
          </div>
        ) : (
          <div className="empty">
            <p>{t.cars.empty}</p>
            <Link className="btn btn-ghost" href={href(lang, path)}>{t.cars.reset}</Link>
          </div>
        )}
        <p className="muted small note-sample">{t.common.sample}</p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </section>
  );
}
