import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Check, X } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/site/static-page";
import { Card, CardBody } from "@/components/ui/card";
import { TIMELINE_STEPS } from "@/lib/domain/deal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/how-it-works", t("howTitle"), t("howDescription"));
}

export default async function HowPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("how");
  const td = await getTranslations("deal.timeline");
  return (
    <StaticPage title={t("title")} subtitle={t("subtitle")}>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {([1, 2, 3, 4, 5, 6] as const).map((n) => (
          <Card key={n}><CardBody>
            <h2 className="font-semibold">{t(`step${n}Title`)}</h2>
            <p className="mt-2 text-sm text-muted">{t(`step${n}Text`)}</p>
          </CardBody></Card>
        ))}
      </div>
      <h2 className="mb-4 mt-12 text-xl font-semibold">{t("timelineTitle")}</h2>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TIMELINE_STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand tabular">{i + 1}</span>{td(s)}
          </li>
        ))}
      </ol>
      <h2 className="mb-4 mt-12 text-xl font-semibold">{t("guaranteesTitle")}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardBody><ul className="space-y-3 text-sm">{(["does1", "does2", "does3"] as const).map((k) => <li key={k} className="flex gap-2"><Check className="size-4 shrink-0 text-ok" />{t(k)}</li>)}</ul></CardBody></Card>
        <Card><CardBody><ul className="space-y-3 text-sm">{(["doesNot1", "doesNot2", "doesNot3"] as const).map((k) => <li key={k} className="flex gap-2"><X className="size-4 shrink-0 text-bad" />{t(k)}</li>)}</ul></CardBody></Card>
      </div>
    </StaticPage>
  );
}
