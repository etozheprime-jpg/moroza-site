import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { carName, getFleetCars } from "@/lib/data";
import { CarArt } from "@/components/CarArt";
import { Price } from "@/components/CarCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDict(lang).dash.title, robots: { index: false, follow: false } };
}

const APPS: [string, string, string, string, "new" | "ok" | "no"][] = [
  ["Tomas K.", "kia-niro-ev-2022", "2–5", "2026-12-03", "new"],
  ["Andrej S.", "toyota-corolla-2021-hibridas", "5+", "2026-12-03", "new"],
  ["Olena V.", "kia-niro-ev-2022", "< 2", "2026-12-02", "new"],
  ["Marius P.", "tesla-model-3-2021", "5+", "2026-12-01", "ok"],
  ["Darius J.", "toyota-c-hr-2020", "2–5", "2026-11-30", "no"],
];

export default async function Dashboard({ params }: PageProps<"/[lang]/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  const d = t.dash;
  const cars = await getFleetCars("vilniaus-ratai");
  const byslug = Object.fromEntries(cars.map((c) => [c.slug, c]));
  const st = { new: d.sNew, ok: d.sOk, no: d.sNo };
  return (
    <section className="section section-tight">
      <div className="wrap">
        <p className="demo-note">{d.demo}</p>
        <div className="row-between section-head">
          <h1>{d.hi}, Vilniaus Ratai</h1>
          <button className="btn btn-primary" type="button">+ {d.add}</button>
        </div>
        <div className="kpis">
          <div className="kpi"><b>1 284</b><span>{d.views}</span><em className="up">+18%</em></div>
          <div className="kpi"><b>{APPS.filter((a) => a[4] === "new").length}</b><span>{d.apps}</span></div>
          <div className="kpi"><b>{cars.length}</b><span>{d.active}</span></div>
          <div className="kpi"><b>2,3%</b><span>{d.conv}</span></div>
        </div>
        <div className="dash-grid">
          <div className="panel">
            <h2 className="h3">{d.inbox}</h2>
            <div className="table-wrap">
              <table className="stack">
                <thead><tr><th>{d.driver}</th><th>{d.car}</th><th>{d.exp}</th><th>{d.date}</th><th>{d.status}</th></tr></thead>
                <tbody>
                  {APPS.map(([n, slug, exp, date, s]) => (
                    <tr key={n}>
                      <td data-l={d.driver}><b>{n}</b></td>
                      <td data-l={d.car}>{byslug[slug] ? carName(byslug[slug]) : slug}</td>
                      <td data-l={d.exp}>{exp}</td>
                      <td data-l={d.date}>{date.slice(5).replace("-", ".")}</td>
                      <td data-l={d.status}><span className={`status status-${s}`}>{st[s]}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="panel">
            <h2 className="h3">{d.listings}</h2>
            <ul className="listings">
              {cars.map((c) => (
                <li key={c.slug}>
                  <div className="thumb"><CarArt color={c.color} label={carName(c)} /></div>
                  <div><b>{carName(c)}</b><br /><Price car={c} lang={lang} t={t} /></div>
                  {c.top ? <span className="status status-ok">{d.boosted}</span> : <button className="btn btn-ghost btn-sm" type="button">{d.boost} · 9 €</button>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
