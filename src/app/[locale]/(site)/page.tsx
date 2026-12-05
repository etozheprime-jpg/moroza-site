import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, BadgeCheck, CalendarCheck2, CarFront, Check, FileLock2, KeyRound, Lock, Repeat2, Scale, ShieldCheck, Wallet } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getFaq, getFacets, getFeatured, getFleets, getPlansAndRules } from "@/lib/data/listings";
import { pageMeta, JsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/supabase/env";
import { Button } from "@/components/ui/button";
import { Container, SectionTitle } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { ListingCard } from "@/components/market/listing-card";
import { HeroSearch } from "@/components/market/hero-search";
import { Faq } from "@/components/market/faq";
import { PricingCards } from "@/components/market/pricing-cards";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/", t("defaultTitle"), t("defaultDescription"), { absolute: true });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tf = await getTranslations("fleets");
  const [facets, featured, fleets, faq, { plans }] = await Promise.all([
    getFacets(), getFeatured(8), getFleets({ verifiedOnly: true, limit: 6 }), getFaq(locale), getPlansAndRules(),
  ]);
  const cityName = (c: { name_en: string; name_lt: string; name_ru: string }) => (locale === "lt" ? c.name_lt : locale === "ru" ? c.name_ru : c.name_en);

  return (
    <>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "Organization", name: "MOROZA", url: SITE_URL, logo: `${SITE_URL}/icon.svg`, areaServed: ["LT", "LV", "EE"] },
        { "@context": "https://schema.org", "@type": "WebSite", name: "MOROZA", url: `${SITE_URL}/${locale}`, inLanguage: locale,
          potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/${locale}/cars?make={make}`, "query-input": "required name=make" } },
      ]} />

      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-10 pb-12 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20">
          <div className="fade-up">
            <Badge tone="brand" className="mb-5">{t("eyebrow")}</Badge>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">{t("title")}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{t("subtitle")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/cars">{t("ctaFind")}<ArrowRight className="size-4" /></Link></Button>
              <Button asChild size="lg" variant="secondary"><Link href="/business">{t("ctaList")}</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link href="/how-it-works">{t("ctaHow")}</Link></Button>
            </div>
          </div>
          <div className="relative fade-up [animation-delay:80ms]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-2">
              <Image src="https://images.unsplash.com/photo-1551952237-954a0e68786c?auto=format&fit=crop&w=1400&q=70" alt="" fill priority sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
              <span className="absolute bottom-2 right-3 text-[10px] text-white/80">Raivis Razgals / Unsplash</span>
            </div>
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-border bg-surface/95 p-4 shadow-[var(--shadow-pop)] backdrop-blur sm:left-auto sm:right-[-12px] sm:w-80">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4 text-brand" />{t("heroCardTitle")}</div>
              <dl className="space-y-1.5 text-sm tabular">
                {[[t("heroCardWeekly"), "140 €"], [t("heroCardInsurance"), `10 € ${tc("perWeek")}`], [t("heroCardContract"), "20 €"], [t("heroCardDeposit"), "200 €"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
                ))}
                <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold"><dt>{t("heroCardFirst")}</dt><dd>370 €</dd></div>
                <div className="flex justify-between gap-3 text-muted"><dt>{t("heroCardMonth")}</dt><dd>650 €</dd></div>
              </dl>
              <p className="mt-2 text-[11px] leading-snug text-subtle">{t("heroCardNote")}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Search */}
      <section className="relative z-10">
        <Container className="pt-6">
          <h2 className="sr-only">{t("searchTitle")}</h2>
          <HeroSearch cities={facets.cities.map((c) => ({ slug: c.slug, name: cityName(c) }))} makes={facets.makes} />
        </Container>
      </section>

      {/* 3. Categories */}
      <section className="py-16">
        <Container>
          <SectionTitle title={t("categoriesTitle")} />
          <div className="grid gap-4 md:grid-cols-3">
            {([["/rent", KeyRound, t("catRentTitle"), t("catRentText"), facets.counts.rent],
              ["/rent-to-own", Repeat2, t("catRtoTitle"), t("catRtoText"), facets.counts.rent_to_own],
              ["/buy", CarFront, t("catBuyTitle"), t("catBuyText"), facets.counts.sale]] as const).map(([href, Icon, title, text, count]) => (
              <Link key={href} href={href} className="group rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]">
                <div className="flex items-center justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></div>
                  <span className="text-sm text-subtle">{t("offersCount", { count })}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted">{text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">{tn(href === "/rent" ? "rent" : href === "/buy" ? "buy" : "rentToOwn")}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. Popular offers */}
      {featured.length ? <section className="pb-16">
        <Container>
          <SectionTitle title={t("popularTitle")} subtitle={t("popularSubtitle")} action={<Button asChild variant="ghost" size="sm"><Link href="/cars">{tc("viewAll")}<ArrowRight className="size-4" /></Link></Button>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((l, i) => <ListingCard key={l.id} l={l} priority={i < 2} />)}
          </div>
        </Container>
      </section> : null}

      {/* 5. Verified fleets */}
      {fleets.length ? <section className="border-y border-border bg-surface py-16">
        <Container>
          <SectionTitle title={t("fleetsTitle")} subtitle={t("fleetsSubtitle")} action={<Button asChild variant="ghost" size="sm"><Link href="/fleets">{tn("fleets")}<ArrowRight className="size-4" /></Link></Button>} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fleets.map((f) => (
              <Link key={f.id} href={{ pathname: "/fleets/[slug]", params: { slug: f.slug } }} className="flex items-center gap-4 rounded-2xl border border-border bg-bg p-4 transition-colors hover:border-brand/40">
                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink text-lg font-bold text-bg">{f.name.slice(0, 1)}</div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-medium"><span className="truncate">{f.name}</span><BadgeCheck className="size-4 shrink-0 text-brand" /></div>
                  <div className="text-sm text-muted">{f.city ? cityName(f.city as never) : ""} · {tf("cars", { count: f.listings })}</div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section> : null}

      {/* 6. Why MOROZA */}
      <section className="py-16">
        <Container>
          <SectionTitle title={t("whyTitle")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {([[Wallet, "why1"], [Lock, "why2"], [CalendarCheck2, "why3"], [Scale, "why4"]] as const).map(([Icon, k]) => (
              <div key={k} className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
                <Icon className="size-6 text-brand" />
                <h3 className="mt-4 font-semibold">{t(`${k}Title`)}</h3>
                <p className="mt-1.5 text-sm text-muted">{t(`${k}Text`)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. How it works */}
      <section className="pb-16">
        <Container>
          <SectionTitle title={t("howTitle")} action={<Button asChild variant="ghost" size="sm"><Link href="/how-it-works">{tc("learnMore")}<ArrowRight className="size-4" /></Link></Button>} />
          <ol className="grid gap-4 md:grid-cols-4">
            {(["how1", "how2", "how3", "how4"] as const).map((k, i) => (
              <li key={k} className="relative rounded-[var(--radius-card)] border border-border bg-surface p-5">
                <span className="grid size-8 place-items-center rounded-full bg-ink text-sm font-semibold text-bg tabular">{i + 1}</span>
                <p className="mt-4 font-medium">{t(k)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 8–9. Drivers & fleets */}
      <section className="pb-16">
        <Container className="grid gap-4 lg:grid-cols-2">
          {([["driversTitle", ["drivers1", "drivers2", "drivers3", "drivers4"], "/register", t("finalDriver")],
            ["fleetsBenefitsTitle", ["fleetsBenefits1", "fleetsBenefits2", "fleetsBenefits3", "fleetsBenefits4"], "/business", t("finalFleet")]] as const).map(([title, items, href, cta], idx) => (
            <div key={title} className={idx === 0 ? "rounded-3xl bg-brand p-8 text-brand-ink" : "rounded-3xl bg-ink p-8 text-bg"}>
              <h2 className="text-2xl font-semibold">{t(title)}</h2>
              <ul className="mt-6 space-y-3">
                {items.map((k) => <li key={k} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 opacity-80" /><span>{t(k)}</span></li>)}
              </ul>
              <Button asChild variant="secondary" className="mt-8 border-transparent"><Link href={href}>{cta}<ArrowRight className="size-4" /></Link></Button>
            </div>
          ))}
        </Container>
      </section>

      {/* 10. Transparency */}
      <section className="border-y border-border bg-surface py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <FileLock2 className="size-8 text-brand" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{t("transparencyTitle")}</h2>
            <p className="mt-3 text-muted">{t("transparencyText")}</p>
          </div>
          <ol className="relative space-y-4 border-l-2 border-border pl-6">
            {(["transparencyItem1", "transparencyItem2", "transparencyItem3", "transparencyItem4"] as const).map((k, i) => (
              <li key={k} className="relative">
                <span className={`absolute -left-[31px] top-1 size-3.5 rounded-full border-2 border-surface ${i === 3 ? "bg-ok" : "bg-brand"}`} />
                <div className="rounded-xl bg-bg px-4 py-3 text-sm"><span className="mr-2 text-xs text-subtle tabular">{`0${i + 1}`}</span>{t(k)}</div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 11. Pricing */}
      {plans.length ? <section className="py-16">
        <Container>
          <SectionTitle title={t("pricingTitle")} subtitle={t("pricingSubtitle")} action={<Button asChild variant="ghost" size="sm"><Link href="/pricing">{tn("pricing")}<ArrowRight className="size-4" /></Link></Button>} />
          <PricingCards plans={plans} />
        </Container>
      </section> : null}

      {/* 12. FAQ */}
      {faq.length ? <section className="pb-16">
        <Container className="max-w-3xl">
          <SectionTitle title={t("faqTitle")} />
          <Faq items={faq} />
        </Container>
      </section> : null}

      {/* 13. Final CTA */}
      <section>
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] sm:p-12 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t("finalTitle")}</h2>
              <p className="mt-2 text-muted">{t("finalText")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/register">{t("finalDriver")}</Link></Button>
              <Button asChild size="lg" variant="secondary"><Link href="/register">{t("finalFleet")}</Link></Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
