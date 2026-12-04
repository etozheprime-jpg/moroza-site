import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { href, pageMeta } from "@/lib/site";
import { Faq } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/for-fleets">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  return pageMeta(lang, "/for-fleets", t.fleets.title, t.fleets.desc);
}

export default async function Fleets({ params }: PageProps<"/[lang]/for-fleets">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  const f = t.fleets;
  return (
    <>
      <section className="hero hero-sm">
        <div className="wrap">
          <h1>{f.h1}</h1>
          <p className="lead">{f.lead}</p>
          <Link href={href(lang, "/dashboard")} className="btn btn-primary">{f.cta}</Link>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="plans">
            {f.plans.map(([name, price, feats], i) => (
              <div key={name as string} className={`card plan ${i === 1 ? "plan-hl" : ""}`}>
                {i === 1 && <span className="pill pill-blue">{f.popular}</span>}
                <h2 className="h3">{name}</h2>
                <p className="price price-big">{price} €<small>{t.common.perMonth}</small></p>
                <ul className="ticks">{(feats as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
                <Link href={href(lang, "/dashboard")} className={`btn btn-block ${i === 1 ? "btn-primary" : "btn-ghost"}`}>{f.choose}</Link>
              </div>
            ))}
          </div>
          <p className="muted small note-sample">{f.priceNote}</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap band-inner">
          <div><h2>{f.topH}</h2><p>{f.topP}</p></div>
          <p className="price price-big on-dark">9 €<small> {f.perCar}</small></p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>{f.whyH}</h2>
          <ol className="steps">
            {f.why.map(([h, p], i) => <li key={h}><span className="step-n">{i + 1}</span><h3>{h}</h3><p className="muted">{p}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="section section-alt">
        <div className="wrap split">
          <div><h2>{f.startH}</h2><p className="muted">{f.startP}</p></div>
          <div className="card plan"><p className="price price-big">49 €</p><Link href={href(lang, "/contact")} className="btn btn-primary btn-block">{f.choose}</Link></div>
        </div>
      </section>
      <Faq title={t.home.faqH} items={t.home.faq} />
    </>
  );
}
