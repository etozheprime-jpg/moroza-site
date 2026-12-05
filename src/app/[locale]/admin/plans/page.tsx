import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { centsToInput, formatMoney } from "@/lib/domain/money";
import { Notice, PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PlanRow, PromoRow } from "@/components/app/admin-client";

export default async function AdminPlans({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { s, denied } = await adminGuard("plans");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: plans }, { data: promos }] = await Promise.all([supabase.from("plans").select("*").order("sort"), supabase.from("promotion_products").select("*")]);
  const canEdit = s!.adminRole === "admin" || s!.adminRole === "super_admin";
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.plans")} />
      {!canEdit ? <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice> : null}
      <Card><CardHeader><CardTitle>{t("admin.plansTitle")}</CardTitle></CardHeader>
        <CardBody className="space-y-4">{(plans ?? []).map((p) => <PlanRow key={p.code} p={{ code: p.code, name: p.name, price: centsToInput(p.price_cents), max_listings: p.max_listings, max_members: p.max_members, active: p.active }} />)}</CardBody>
      </Card>
      <Card><CardHeader><CardTitle>{t("admin.promoProducts")}</CardTitle></CardHeader>
        <CardBody className="space-y-4">{(promos ?? []).map((p) => <PromoRow key={p.code} p={{ code: p.code, price: centsToInput(p.price_cents), duration_days: p.duration_days, active: p.active, label: t(`pricing.promo_${p.code}` as "pricing.promo_top_week", { price: formatMoney(p.price_cents, locale) }) }} />)}</CardBody>
      </Card>
    </div>
  );
}
