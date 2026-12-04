import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { allFleets, getCars } from "@/lib/data";
import { href } from "@/lib/site";
import { CarCard } from "@/components/CarCard";
import { CarArt } from "@/components/CarArt";
import { Faq } from "@/components/Bits";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  const [cars, fleets] = await Promise.all([getCars(), allFleets()]);
  const top = cars.filter((c) => c.top).concat(cars.filter((c) => !c.top)).slice(0, 6);
  const fleetBy = Object.fromEntries(fleets.map((f) => [f.slug, f]));
  const minRent = Math.min(...cars.filter((c) => c.deal === "rent").map((c) => c.price));
  const minRto = Math.min(...cars.filter((c) => c.deal === "rto").map((c) => c.price));
  const minBuy = Math.min(...cars.filter((c) => c.deal === "buy").map((c) => c.price));
  const cats = [
    { path: "/rent", name: t.deal.rent, text: t.home.cats.rent, from: `${minRent} €${t.common.perWeek}`, count: cars.filter((c) => c.deal === "rent").length },
    { path: "/rent-to-own", name: t.deal.rto, text: t.home.cats.rto, from: `${minRto} €${t.common.perWeek}`, count: cars.filter((c) => c.deal === "rto").length },
    { path: "/buy", name: t.deal.buy, text: t.home.cats.buy, from: `${minBuy.toLocaleString(lang)} €`, count: cars.filter((c) => c.deal === "buy").length },
  ];
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>{t.home.h1}</h1>
            <p className="lead">{t.home.lead}</p>
            <form className="quick" action={href(lang, "/cars")} method="get">
              <label className="field">
                <span>{t.common.deal}</span>
                <select name="deal" defaultValue="rent">
                  <option value="">{t.deal.all}</option>
                  <option value="rent">{t.deal.rent}</option>
                  <option value="rto">{t.deal.rto}</option>
                  <option value="buy">{t.deal.buy}</option>
                </select>
              </label>
              <label className="field">
                <span>{t.common.fuel}</span>
                <select name="fuel" defaultValue="">
                  <option value="">{t.fuel.all}</option>
                  <option value="hybrid">{t.fuel.hybrid}</option>
                  <option value="ev">{t.fuel.ev}</option>
                  <option value="lpg">{t.fuel.lpg}</option>
                </select>
              </label>
              <button className="btn btn-primary" type="submit">{t.home.searchBtn}</button>
            </form>
            <dl className="hero-stats">
              <div><dt>{fleets.length}</dt><dd>{t.home.stats[0]}</dd></div>
              <div><dt>{cars.length}</dt><dd>{t.home.stats[1]}</dd></div>
              <div><dt>~3 h</dt><dd>{t.home.stats[2]}</dd></div>
            </dl>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-card hc-1"><CarArt color="#1d4ed8" label="" /><b>Kia Niro EV</b><span>249 €{t.common.perWeek}</span></div>
            <div className="hero-card hc-2"><CarArt color="#e8e9ec" label="" /><b>Toyota Corolla</b><span>215 €{t.common.perWeek}</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{t.home.catsH}</h2>
          <div className="cats">
            {cats.map((c) => (
              <Link key={c.path} href={href(lang, c.path)} className="card cat">
                <div className="row-between"><h3>{c.name}</h3><span className="pill">{c.count}</span></div>
                <p className="muted">{c.text}</p>
                <span className="cat-from">{t.common.from} <b>{c.from}</b> →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="wrap">
          <div className="row-between section-head">
            <h2>{t.home.topH}</h2>
            <Link href={href(lang, "/cars")} className="link-arrow">{t.common.seeAll} →</Link>
          </div>
          <div className="grid-cars">
            {top.map((c) => <CarCard key={c.slug} car={c} fleet={fleetBy[c.fleet]} lang={lang} t={t} />)}
          </div>
          <p className="muted small note-sample">{t.common.sample}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{t.home.howH}</h2>
          <ol className="steps">
            {t.home.how.map(([h, p], i) => (
              <li key={h}><span className="step-n">{i + 1}</span><h3>{h}</h3><p className="muted">{p}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>{t.home.fleetsH}</h2>
            <p>{t.home.fleetsP}</p>
          </div>
          <Link href={href(lang, "/for-fleets")} className="btn btn-light">{t.home.fleetsBtn}</Link>
        </div>
      </section>

      <Faq title={t.home.faqH} items={t.home.faq} />
    </>
  );
}
