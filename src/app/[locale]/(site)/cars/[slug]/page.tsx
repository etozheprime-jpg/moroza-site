import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, Building2, Check, ChevronRight, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getListingForPage, getSimilar } from "@/lib/data/listings";
import { getSession } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { idFromSlug, listingSlug } from "@/lib/domain/slug";
import { formatMoney } from "@/lib/domain/money";
import { costOfTerms } from "@/lib/domain/cost";
import { JsonLd, pageMeta, localizedUrl } from "@/lib/seo";
import { Container, SectionTitle } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { CostBreakdown, termsFromListing } from "@/components/market/cost-breakdown";
import { ListingCard } from "@/components/market/listing-card";
import { ApplyButton, CostCalculator, FavoriteButton, Gallery, ReportButton, ViewTracker } from "@/components/market/car-client";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(slug: string) {
  const id = idFromSlug(slug);
  return id ? getListingForPage(id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const l = await load(slug);
  if (!l) return {};
  const t = await getTranslations({ locale, namespace: "offer" });
  const tc = await getTranslations({ locale, namespace: "car" });
  const terms = termsFromListing(l);
  const c = costOfTerms(terms);
  const price = l.offer_type === "sale" ? formatMoney(l.sale_price_cents, locale) : `${formatMoney(c.monthlyEquivalent, locale)} ${tc("monthlyEquivalent").toLowerCase()}`;
  const city = (locale === "lt" ? l.city?.name_lt : locale === "ru" ? l.city?.name_ru : l.city?.name_en) ?? "";
  return pageMeta(locale, { pathname: "/cars/[slug]", params: { slug: listingSlug(l) } },
    `${l.title} — ${t(l.offer_type)}, ${city}`,
    `${l.title}: ${price}. ${tc("deposit")}: ${formatMoney(l.deposit_cents, locale)}. ${l.description.slice(0, 110)}`,
    { image: l.photos?.[0]?.url, noindex: l.status !== "approved" || l.is_demo });
}

export default async function CarPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const l = await load(slug);
  if (!l) notFound();
  const t = await getTranslations();
  const session = await getSession();
  const terms = termsFromListing(l);
  const similar = l.status === "approved" ? await getSimilar({ id: l.id, offer_type: l.offer_type, city_id: l.city_id }) : [];
  const m = (c: number | null | undefined) => formatMoney(c, locale);
  const city = (locale === "lt" ? l.city?.name_lt : locale === "ru" ? l.city?.name_ru : l.city?.name_en) ?? "";
  const v = l.vehicle!;
  const includes = (l.includes ?? {}) as Record<string, boolean>;
  const extras = (l.extra_fees ?? []) as { label: string; cents: number; period: string }[];
  const photos = [...(l.photos ?? [])].sort((a, b) => a.position - b.position);

  let favorite = false;
  let existingDeal: string | null = null;
  let own = false;
  if (session) {
    const supabase = await createClient();
    const [{ data: fav }, { data: deal }] = await Promise.all([
      supabase.from("favorites").select("listing_id").eq("user_id", session.userId).eq("listing_id", l.id).maybeSingle(),
      supabase.from("deals").select("number").eq("listing_id", l.id).eq("customer_id", session.userId).not("status", "in", "(completed,rejected,cancelled)").maybeSingle(),
    ]);
    favorite = !!fav;
    existingDeal = deal?.number ?? null;
    own = l.owner_user_id === session.userId || session.memberships.some((mm) => mm.org_id === l.org_id);
  }
  const minWeeks = Math.max(1, Math.ceil((l.min_term_days ?? 7) / 7));
  const specs: [string, string][] = [
    [t("car.year"), String(v.year)],
    [t("car.mileage"), `${new Intl.NumberFormat(locale).format(v.mileage_km)} km`],
    [t("car.fuel"), t(`fuel.${v.fuel}`)],
    [t("car.gearbox"), t(`gearbox.${v.gearbox}`)],
    ...(v.seats ? [[t("car.seats"), String(v.seats)] as [string, string]] : []),
    ...(v.color ? [[t("car.color"), v.color] as [string, string]] : []),
    [t("car.city"), city],
    [t("car.available"), l.available_from && l.available_from > new Date().toISOString().slice(0, 10) ? new Date(l.available_from).toLocaleDateString(locale) : t("car.availableNow")],
  ];

  return (
    <Container className="py-6 sm:py-10">
      <ViewTracker id={l.id} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Car", name: l.title, brand: { "@type": "Brand", name: v.make }, model: v.model,
        vehicleModelDate: String(v.year), fuelType: v.fuel, vehicleTransmission: v.gearbox,
        mileageFromOdometer: { "@type": "QuantitativeValue", value: v.mileage_km, unitCode: "KMT" },
        image: photos.map((p) => p.url), description: l.description,
        offers: {
          "@type": "Offer", priceCurrency: "EUR", availability: "https://schema.org/InStock",
          price: ((l.offer_type === "sale" ? l.sale_price_cents : l.offer_type === "rent_to_own" ? l.installment_cents : l.price_week_cents ?? l.price_month_cents ?? l.price_day_cents) ?? 0) / 100,
          ...(l.offer_type !== "sale" ? { priceSpecification: { "@type": "UnitPriceSpecification", unitCode: l.offer_type === "rent" && l.price_week_cents ? "WEE" : "MON", price: ((l.installment_cents ?? l.price_week_cents ?? l.price_month_cents ?? 0) / 100) } } : {}),
          seller: l.org ? { "@type": "Organization", name: l.org.name } : undefined,
        },
      }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: t("common.breadcrumbHome"), item: localizedUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: t("car.breadcrumbCars"), item: localizedUrl(locale, "/cars") },
        { "@type": "ListItem", position: 3, name: l.title },
      ] }} />

      <nav className="mb-4 flex items-center gap-1 text-sm text-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">{t("common.breadcrumbHome")}</Link><ChevronRight className="size-3.5" />
        <Link href={l.offer_type === "rent" ? "/rent" : l.offer_type === "sale" ? "/buy" : "/rent-to-own"} className="hover:text-ink">{t(`offer.${l.offer_type}`)}</Link><ChevronRight className="size-3.5" />
        <span className="truncate text-ink">{l.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 space-y-8">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="ink">{t(`offer.${l.offer_type}`)}</Badge>
              {l.status === "approved" ? <Badge tone="ok"><Check className="size-3" />{t("car.listingChecked")}</Badge> : <Badge tone="warn">{t(`listings.status.${l.status}`)}</Badge>}
              {l.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{l.title}</h1>
            <p className="mt-1 text-sm text-muted">{city} · {t("car.views", { count: l.views30 })}</p>
          </div>
          <Gallery photos={photos} title={l.title} demo={l.is_demo} />

          {/* mobile: price + apply right after photos (CLAUDE rule: visible without scrolling past specs) */}
          <div className="lg:hidden"><PriceCard /></div>

          <section>
            <h2 className="mb-3 text-lg font-semibold">{t("car.specs")}</h2>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
              {specs.map(([k, val]) => (
                <div key={k} className="bg-surface p-3"><dt className="text-xs text-subtle">{k}</dt><dd className="mt-0.5 font-medium">{val}</dd></div>
              ))}
            </dl>
          </section>

          {l.offer_type !== "sale" ? (
            <section className="grid gap-4 sm:grid-cols-2">
              <Card><CardBody>
                <h2 className="mb-3 font-semibold">{t("car.includes")}</h2>
                <ul className="space-y-2 text-sm">
                  {(["commercial_insurance", "maintenance", "tyres", "roadside"] as const).map((k) => (
                    <li key={k} className="flex items-center gap-2">{includes[k] ? <Check className="size-4 text-ok" /> : <X className="size-4 text-subtle" />}<span className={includes[k] ? "" : "text-muted"}>{t(`includes.${k}`)}</span></li>
                  ))}
                </ul>
              </CardBody></Card>
              <Card><CardBody>
                <h2 className="mb-3 font-semibold">{t("car.extras")}</h2>
                {extras.length ? (
                  <ul className="space-y-2 text-sm">
                    {extras.map((e) => <li key={e.label} className="flex justify-between gap-3"><span>{e.label}</span><span className="tabular text-muted">{m(e.cents)} {e.period === "once" ? `(${t("period.once")})` : `/ ${t(`period.${e.period as "week"}`)}`}</span></li>)}
                  </ul>
                ) : <p className="text-sm text-muted">{t("car.noExtras")}</p>}
                <div className="mt-4 border-t border-border pt-3 text-sm">
                  <div className="text-muted">{t("car.mileageLimit")}</div>
                  <div>{l.mileage_limit_km_week ? t("car.mileageLimitValue", { km: l.mileage_limit_km_week, price: m(l.excess_km_cents) }) : t("car.unlimited")}</div>
                </div>
              </CardBody></Card>
              {l.deposit_return_terms ? <Card><CardBody><h2 className="mb-2 font-semibold">{t("car.depositReturn")}</h2><p className="text-sm text-muted">{l.deposit_return_terms}</p></CardBody></Card> : null}
              {l.return_terms ? <Card><CardBody><h2 className="mb-2 font-semibold">{t("car.returnTerms")}</h2><p className="text-sm text-muted">{l.return_terms}</p></CardBody></Card> : null}
            </section>
          ) : null}

          {l.description ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">{t("car.description")}</h2>
              <p className="whitespace-pre-line text-muted">{l.description}</p>
            </section>
          ) : null}
          <ReportButton listingId={l.id} loggedIn={!!session} />
        </div>

        <aside className="hidden lg:block"><div className="sticky top-24 space-y-4"><PriceCard /></div></aside>
      </div>

      {similar.length ? (
        <section className="mt-16">
          <SectionTitle title={t("car.similar")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{similar.map((s) => <ListingCard key={s.id} l={s} />)}</div>
        </section>
      ) : null}
    </Container>
  );

  function PriceCard() {
    return (
      <>
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t("car.realCost")}</h2>
              <FavoriteButton id={l!.id} initial={favorite} loggedIn={!!session} />
            </div>
            <CostBreakdown terms={terms} />
            <ApplyButton listingId={l!.id} title={l!.title} offer={l!.offer_type} loggedIn={!!session} ownListing={own} existingDeal={existingDeal} minWeeks={minWeeks} />
          </CardBody>
        </Card>
        {l!.offer_type === "rent" ? (
          <Card><CardBody><h3 className="mb-3 font-semibold">{t("car.calculator")}</h3><CostCalculator terms={terms} /></CardBody></Card>
        ) : null}
        <Card>
          <CardBody>
            <div className="text-xs font-medium uppercase tracking-wide text-subtle">{l!.org ? t("car.provider") : t("car.seller")}</div>
            {l!.org ? (
              <Link href={{ pathname: "/fleets/[slug]", params: { slug: l!.org.slug } }} className="mt-2 flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-ink font-bold text-bg">{l!.org.name.slice(0, 1)}</div>
                <div>
                  <div className="flex items-center gap-1.5 font-medium">{l!.org.name}{l!.org.status === "verified" ? <BadgeCheck className="size-4 text-brand" /> : null}</div>
                  <div className="text-xs text-muted">{l!.org.founded_year ? t("fleets.since", { year: l!.org.founded_year }) : null}</div>
                </div>
              </Link>
            ) : (
              <div className="mt-2 flex items-center gap-2 font-medium"><Building2 className="size-4 text-subtle" />{t("catalog.privateSeller")}</div>
            )}
            <p className="mt-3 flex items-start gap-2 text-xs text-muted">
              {l!.org?.status === "verified" ? <ShieldCheck className="size-4 shrink-0 text-ok" /> : <ShieldAlert className="size-4 shrink-0 text-warn" />}
              {l!.org?.status === "verified" ? t("car.verifiedProvider") : t("car.unverifiedProvider")}
            </p>
            <p className="mt-2 text-xs text-subtle">{t("fleets.contactsHidden")}</p>
          </CardBody>
        </Card>
      </>
    );
  }
}
