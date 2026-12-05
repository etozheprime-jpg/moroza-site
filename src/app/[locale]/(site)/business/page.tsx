import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, CalendarRange, ClipboardList, LayoutDashboard, MessagesSquare, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/business", t("businessTitle"), t("businessDescription"));
}

export default async function BusinessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("business");
  const icons = [ClipboardList, MessagesSquare, CalendarRange, LayoutDashboard, Users, BadgeCheck];
  return (
    <StaticPage title={t("title")} subtitle={t("subtitle")}>
      <Button asChild size="lg" className="mb-10"><Link href="/register">{t("cta")}</Link></Button>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {([1, 2, 3, 4, 5, 6] as const).map((n, i) => {
          const Icon = icons[i];
          return (
            <Card key={n}><CardBody>
              <Icon className="size-6 text-brand" />
              <h2 className="mt-4 font-semibold">{t(`feature${n}Title`)}</h2>
              <p className="mt-1.5 text-sm text-muted">{t(`feature${n}Text`)}</p>
            </CardBody></Card>
          );
        })}
      </div>
      <div className="mt-10 rounded-3xl bg-ink p-8 text-bg">
        <h2 className="text-xl font-semibold">{t("sellersTitle")}</h2>
        <p className="mt-2 max-w-2xl opacity-80">{t("sellersText")}</p>
        <Button asChild variant="secondary" className="mt-6 border-transparent"><Link href="/register">{t("cta")}</Link></Button>
      </div>
    </StaticPage>
  );
}
