import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCities } from "@/lib/data/manage";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { CreateOrgForm } from "@/components/app/org-forms";

export default async function NewOrgPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("fleet");
  return (
    <div className="max-w-3xl">
      <PageHeader title={t("noOrgTitle")} subtitle={t("noOrgText")} />
      <Card><CardBody><CreateOrgForm cities={await getCities(locale)} /></CardBody></Card>
    </div>
  );
}
