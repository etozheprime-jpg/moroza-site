import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Card, CardBody } from "@/components/ui/card";
import { Notice } from "@/components/ui/misc";
import { ContactForm } from "@/components/site/contact-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/contact", t("contactTitle"), t("contactDescription"));
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  return (
    <StaticPage title={t("title")} subtitle={t("subtitle")}>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card><CardBody><ContactForm /></CardBody></Card>
        <div className="space-y-4">
          <Card><CardBody className="space-y-4 text-sm">
            <div className="flex gap-3"><Mail className="size-5 text-brand" /><div><div className="text-subtle">{t("emailLabel")}</div><a href="mailto:hello@moroza.app" className="font-medium">hello@moroza.app</a></div></div>
            <div className="flex gap-3"><MapPin className="size-5 text-brand" /><div><div className="text-subtle">{t("addressLabel")}</div><div className="font-medium">{t("address")}</div></div></div>
          </CardBody></Card>
          <Notice tone="neutral">{t("dealHint")}</Notice>
        </div>
      </div>
    </StaticPage>
  );
}
