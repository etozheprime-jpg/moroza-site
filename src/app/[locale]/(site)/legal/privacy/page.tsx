import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Notice } from "@/components/ui/misc";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMeta(locale, "/legal/privacy", t("privacyTitle"), t("privacyTitle"));
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const sections = t.raw("privacy") as [string, string][];
  return (
    <StaticPage title={t("privacyTitle")} narrow>
      <Notice tone="warn" className="mb-8">{t("draftNotice")}</Notice>
      <div className="space-y-6">
        {sections.map(([h, p]) => <section key={h}><h2 className="font-semibold">{h}</h2><p className="mt-1.5 text-sm leading-relaxed text-muted">{p}</p></section>)}
      </div>
    </StaticPage>
  );
}
