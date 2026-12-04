import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import { href } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer({ lang, t }: { lang: Locale; t: Dict }) {
  const col = (title: string, items: [string, string][]) => (
    <div>
      <h2 className="foot-h">{title}</h2>
      <ul>
        {items.map(([p, l]) => (
          <li key={p}><Link href={href(lang, p)}>{l}</Link></li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <Logo />
          <p className="muted">{t.footer.tagline}</p>
          <p className="muted small">info@moroza.lt · +370 600 00000</p>
        </div>
        {col(t.footer.drivers, [["/rent", t.nav.rent], ["/rent-to-own", t.nav.rto], ["/buy", t.nav.buy], ["/cars", t.nav.cars]])}
        {col(t.footer.fleets, [["/for-fleets", t.nav.fleets], ["/dashboard", t.nav.dashboard]])}
        {col(t.footer.company, [["/about", t.footer.about], ["/contact", t.footer.contact], ["/privacy", t.footer.privacy]])}
      </div>
      <div className="wrap foot-bottom muted small">© {new Date().getFullYear()} MOROZA · {t.footer.rights}</div>
    </footer>
  );
}
