import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/about", t("aboutTitle"), t("aboutDescription"));
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  return (
    <StaticPage title={t("title")} subtitle={t("lead")} narrow>
      <div className="space-y-8">
        <section><h2 className="text-xl font-semibold">{t("missionTitle")}</h2><p className="mt-2 text-muted">{t("missionText")}</p></section>
        <section>
          <h2 className="text-xl font-semibold">{t("valuesTitle")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["value1", "value2", "value3", "value4"] as const).map((k) => <Card key={k}><CardBody className="text-sm">{t(k)}</CardBody></Card>)}
          </div>
        </section>
        <section><h2 className="text-xl font-semibold">{t("independenceTitle")}</h2><p className="mt-2 text-muted">{t("independenceText")}</p></section>
        <section><h2 className="text-xl font-semibold">{t("statusTitle")}</h2><p className="mt-2 text-muted">{t("statusText")}</p></section>
      </div>
    </StaticPage>
  );
}
