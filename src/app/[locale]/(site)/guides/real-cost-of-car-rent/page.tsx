import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { JsonLd, pageMeta, localizedUrl } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Button } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/guides/real-cost-of-car-rent", t("guideTitle"), t("guideDescription"), { type: "article" });
}

export default async function GuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("guide");
  return (
    <StaticPage title={t("title")} subtitle={t("lead")} narrow>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: t("title"), inLanguage: locale, url: localizedUrl(locale, "/guides/real-cost-of-car-rent"), publisher: { "@type": "Organization", name: "MOROZA" } }} />
      <article className="space-y-8">
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <section key={n}><h2 className="text-xl font-semibold">{t(`s${n}Title`)}</h2><p className="mt-2 leading-relaxed text-muted">{t(`s${n}Text`)}</p></section>
        ))}
        <Button asChild size="lg"><Link href="/cars">{t("cta")}</Link></Button>
      </article>
    </StaticPage>
  );
}
