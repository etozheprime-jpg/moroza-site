import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { carName, getCar, getFleet } from "@/lib/data";
import { href } from "@/lib/site";
import { CarArt } from "@/components/CarArt";
import { Price } from "@/components/CarCard";
import { ApplyForm } from "@/components/ApplyForm";
import { Breadcrumbs } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/apply/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const car = await getCar(slug);
  if (!hasLocale(lang) || !car) return {};
  return { title: `${getDict(lang).apply.title}: ${carName(car)}`, robots: { index: false, follow: true } };
}

export default async function ApplyPage({ params }: PageProps<"/[lang]/apply/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const car = await getCar(slug);
  if (!car) notFound();
  const t = getDict(lang);
  const fleet = await getFleet(car.fleet);
  const name = carName(car);
  return (
    <section className="section section-tight">
      <div className="wrap">
        <Breadcrumbs items={[["MOROZA", href(lang)], [name, href(lang, `/car/${slug}`)], [t.apply.title, href(lang, `/apply/${slug}`)]]} />
        <div className="detail">
          <div className="detail-main">
            <h1>{t.apply.h1} {name}</h1>
            <p className="lead muted">{t.apply.lead}</p>
            <ApplyForm t={t} lang={lang} car={slug} />
          </div>
          <aside className="detail-side">
            <div className="panel sticky">
              <p className="muted small">{t.apply.summary}</p>
              <div className="summary-pic"><CarArt color={car.color} label={name} /></div>
              <h2 className="h3">{name} {car.year}</h2>
              <Price car={car} lang={lang} t={t} big />
              {fleet && <p className="muted small">{fleet.name} · ★ {fleet.rating.toFixed(1)} · {t.car.replies} {fleet.replyHours} h</p>}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
