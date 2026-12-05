import Link from "next/link";
import type { Dict } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/config";
import { Logo } from "./Logo";

export function Footer({ country, lang, t }: { country: string; lang: Lang; t: Dict }) {
  const base = `/${country}/${lang}`;
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-[15px] text-muted">{t.footer.tagline}</p>
          <p className="mt-4 inline-flex rounded-full bg-attention-bg px-3 py-1 text-[13px] text-attention">{t.home.demoNote}</p>
        </div>
        <div>
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">{t.footer.product}</h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li><Link className="hover:text-brand" href={`${base}/catalog/?segment=taxi`}>{t.nav.taxi}</Link></li>
            <li><Link className="hover:text-brand" href={`${base}/catalog/?segment=private`}>{t.nav.private}</Link></li>
            <li><Link className="hover:text-brand" href={`${base}/catalog/?segment=private&mode=sale`}>{t.mode.sale}</Link></li>
            <li><Link className="hover:text-brand" href={`${base}/#fleets`}>{t.nav.fleets}</Link></li>
            <li><Link className="hover:text-brand" href={`${base}/#investors`}>{t.nav.investors}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">{t.footer.company}</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-muted">
            <li>{t.footer.about}</li>
            <li>{t.footer.pricing}</li>
            <li>{t.footer.privacy}</li>
            <li>{t.footer.terms}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1200px] px-4 py-5 text-[13px] text-muted sm:px-6">
          © {new Date().getFullYear()} MOROZA. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
