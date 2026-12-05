import { getLocale, getTranslations } from "next-intl/server";
import { SearchX } from "lucide-react";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getFacets, parseFilters, searchListings, type OfferType } from "@/lib/data/listings";
import { Container, EmptyState, PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/supabase/env";
import { listingSlug } from "@/lib/domain/slug";
import { ListingCard } from "./listing-card";
import { CatalogFilters, SortSelect } from "./catalog-filters";
import { CompareBar } from "./compare";

export async function Catalog({ preset, title, subtitle, searchParams, basePath }: {
  preset?: OfferType; title: string; subtitle?: string; searchParams: Record<string, string | string[] | undefined>; basePath: "/cars" | "/rent" | "/rent-to-own" | "/buy";
}) {
  const t = await getTranslations();
  const locale = await getLocale();
  const filters = parseFilters(searchParams, preset);
  const [{ items, total, pages }, facets] = await Promise.all([searchListings(filters), getFacets()]);
  const cityName = (c: { name_en: string; name_lt: string; name_ru: string }) => (locale === "lt" ? c.name_lt : locale === "ru" ? c.name_ru : c.name_en);
  const page = filters.page ?? 1;
  const pageHref = (p: number) => ({ pathname: basePath, query: { ...Object.fromEntries(Object.entries(searchParams).filter(([, v]) => typeof v === "string")), page: String(p) } });

  return (
    <Container className="py-8 sm:py-10">
      <PageHeader title={title} subtitle={subtitle} />
      <div className="flex flex-col gap-6 lg:flex-row">
        <Suspense><CatalogFilters cities={facets.cities.map((c) => ({ slug: c.slug, name: cityName(c) }))} makes={facets.makes} showOffer={!preset} /></Suspense>
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">{t("catalog.results", { count: total })}</p>
            <Suspense><SortSelect /></Suspense>
          </div>
          {items.length === 0 ? (
            <EmptyState icon={<SearchX className="size-6" />} title={t("catalog.emptyTitle")} text={t("catalog.emptyText")}
              action={<Button asChild variant="secondary"><Link href={basePath}>{t("catalog.emptyReset")}</Link></Button>} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((l, i) => <ListingCard key={l.id} l={l} priority={i < 3} />)}
            </div>
          )}
          {pages > 1 ? (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
              {page > 1 ? <Button asChild variant="secondary" size="sm"><Link href={pageHref(page - 1) as never} rel="prev">{t("common.back")}</Link></Button> : null}
              <span className="px-3 text-sm text-muted">{t("catalog.page", { page, pages })}</span>
              {page < pages ? <Button asChild variant="secondary" size="sm"><Link href={pageHref(page + 1) as never} rel="next">{t("common.next")}</Link></Button> : null}
            </nav>
          ) : null}
        </div>
      </div>
      <CompareBar />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList",
        itemListElement: items.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${locale}/cars/${listingSlug({ id: l.id!, title: l.title! })}`, name: l.title })),
      }} />
    </Container>
  );
}
