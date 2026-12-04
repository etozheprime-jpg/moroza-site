import type { Locale } from "@/lib/i18n";
import { href } from "@/lib/site";
import { Breadcrumbs } from "./Bits";

export function TextPage({ lang, path, title, body }: { lang: Locale; path: string; title: string; body: string[] }) {
  return (
    <section className="section section-tight">
      <div className="wrap prose">
        <Breadcrumbs items={[["MOROZA", href(lang)], [title, href(lang, path)]]} />
        <h1>{title}</h1>
        {body.map((p) => <p key={p}>{p}</p>)}
      </div>
    </section>
  );
}
