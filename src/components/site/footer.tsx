import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/misc";
import { Logo } from "./logo";

export async function Footer() {
  const t = await getTranslations("footer");
  const n = await getTranslations("nav");
  const cols = [
    { title: t("marketplace"), links: [["/rent", n("rent")], ["/rent-to-own", n("rentToOwn")], ["/buy", n("buy")], ["/fleets", n("fleets")], ["/compare", t("compare")]] },
    { title: t("company"), links: [["/about", n("about")], ["/how-it-works", n("howItWorks")], ["/business", n("business")], ["/pricing", n("pricing")], ["/contact", n("contact")]] },
    { title: t("legal"), links: [["/legal/terms", t("terms")], ["/legal/privacy", t("privacy")], ["/guides/real-cost-of-car-rent", t("guide")]] },
  ] as const;
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-muted">{t("tagline")}</p>
          <p className="mt-4 text-xs leading-relaxed text-subtle">Transparency. Trust. Mobility. Finance.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <div className="mb-3 text-sm font-semibold">{c.title}</div>
            <ul className="space-y-2 text-sm text-muted">
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href as never} className="hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="border-t border-border py-6 text-xs text-subtle">
        <p className="max-w-3xl">{t("disclaimer")}</p>
        <p className="mt-2">{t("rights", { year: new Date().getFullYear() })}</p>
      </Container>
    </footer>
  );
}
