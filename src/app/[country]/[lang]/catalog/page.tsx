import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/CatalogClient";
import { allCities, allListings } from "@/lib/data/repository";
import type { Lang } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";

type Params = Promise<{ country: string; lang: Lang }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country, lang } = await params;
  const t = getDict(lang);
  return pageMeta({ country, lang, path: "/catalog/", title: `${t.meta.catalogTitle} | MOROZA`, description: t.meta.catalogDescription });
}

export default async function CatalogPage({ params }: { params: Params }) {
  const { country, lang } = await params;
  const t = getDict(lang);
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6">
      <h1 className="text-[30px] font-semibold text-ink">{t.catalog.title}</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="h-96" />}>
          <CatalogClient items={allListings()} cities={allCities()} lang={lang} t={t} base={`/${country}/${lang}`} />
        </Suspense>
      </div>
    </div>
  );
}
