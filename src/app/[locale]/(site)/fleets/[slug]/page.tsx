import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, Clock, ShieldAlert } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { getFleet } from "@/lib/data/listings";
import { JsonLd, pageMeta, localizedUrl } from "@/lib/seo";
import { Container, EmptyState, SectionTitle } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { ListingCard } from "@/components/market/listing-card";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const f = await getFleet(slug);
  if (!f) return {};
  return pageMeta(locale, { pathname: "/fleets/[slug]", params: { slug } }, f.org.name, f.org.description.slice(0, 155), { noindex: f.org.is_demo });
}

export default async function FleetPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const f = await getFleet(slug);
  if (!f) notFound();
  const t = await getTranslations();
  const city = f.org.city as unknown as { name_en: string; name_lt: string; name_ru: string } | null;
  const cityName = city ? (locale === "lt" ? city.name_lt : locale === "ru" ? city.name_ru : city.name_en) : "";
  return (
    <Container className="py-10">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AutoRental", name: f.org.name, description: f.org.description, url: localizedUrl(locale, { pathname: "/fleets/[slug]", params: { slug } }), address: { "@type": "PostalAddress", addressLocality: cityName, addressCountry: "LT" } }} />
      <div className="flex flex-col gap-6 rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-8">
        <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-ink text-3xl font-bold text-bg">{f.org.name.slice(0, 1)}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{f.org.name}</h1>
            {f.org.status === "verified" ? <Badge tone="ok"><BadgeCheck className="size-3" />{t("common.verified")}</Badge>
              : f.org.status === "pending" ? <Badge tone="warn"><Clock className="size-3" />{t("common.pendingVerification")}</Badge>
              : <Badge><ShieldAlert className="size-3" />{t("common.notVerified")}</Badge>}
            {f.org.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}
          </div>
          <p className="mt-1 text-muted">{cityName} · {t(f.org.kind === "dealer" ? "fleets.dealer" : "fleets.fleet")}{f.org.founded_year ? ` · ${t("fleets.since", { year: f.org.founded_year })}` : ""}</p>
          {f.org.verified_at ? <p className="mt-2 text-xs text-subtle">{t("fleets.verifiedHint", { date: new Date(f.org.verified_at).toLocaleDateString(locale) })}</p> : null}
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <SectionTitle title={t("fleets.offers")} subtitle={t("fleets.cars", { count: f.listings.length })} />
          {f.listings.length ? (
            <div className="grid gap-4 sm:grid-cols-2">{f.listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          ) : <EmptyState title={t("fleets.noOffers")} />}
        </section>
        <aside className="space-y-4">
          <Card><CardBody><h2 className="mb-2 font-semibold">{t("fleets.about")}</h2><p className="text-sm text-muted">{f.org.description}</p></CardBody></Card>
          <Card><CardBody><h2 className="mb-2 font-semibold">{t("fleets.contacts")}</h2><p className="text-sm text-muted">{t("fleets.contactsHidden")}</p></CardBody></Card>
        </aside>
      </div>
    </Container>
  );
}
