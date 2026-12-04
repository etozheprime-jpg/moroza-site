import Link from "next/link";
import { SITE_URL, jsonLd } from "@/lib/site";

export function Faq({ title, items }: { title: string; items: string[][] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <section className="section">
      <div className="wrap faq-wrap">
        <h2>{title}</h2>
        <div className="faq">
          {items.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </section>
  );
}

export function Breadcrumbs({ items }: { items: [string, string][] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <ol>
        {items.map(([name, path], i) => (
          <li key={path}>{i < items.length - 1 ? <Link href={path}>{name}</Link> : <span aria-current="page">{name}</span>}</li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </nav>
  );
}
