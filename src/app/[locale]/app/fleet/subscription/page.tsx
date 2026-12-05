import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { getPlansAndRules } from "@/lib/data/listings";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader } from "@/components/ui/misc";
import { PricingCards } from "@/components/market/pricing-cards";
import { PlanButton } from "@/components/app/org-forms";

export default async function SubscriptionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const org = await getActiveOrg(s);
  if (!org) redirect({ href: "/app/fleet", locale });
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ plans }, { data: sub }, { count }] = await Promise.all([
    getPlansAndRules(),
    supabase.from("subscriptions").select("*").eq("org_id", org!.org_id).maybeSingle(),
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("org_id", org!.org_id).in("status", ["pending", "approved"]),
  ]);
  const current = plans.find((p) => p.code === (sub?.plan_code ?? org!.org.plan_code));
  const requested = plans.find((p) => p.code === sub?.requested_plan_code);
  const isOwner = org!.role === "owner";
  return (
    <div className="space-y-6">
      <PageHeader title={t("fleet.subscriptionTitle")} subtitle={org!.org.name} />
      <Notice tone="brand">{t("fleet.planActive", { plan: current?.name ?? "" })} · {t("fleet.planUsage", { used: count ?? 0, max: current?.max_listings ?? 0 })}</Notice>
      {requested ? <Notice tone="warn">{t("fleet.planPending", { plan: requested.name })}. {t("fleet.planPendingHint")}</Notice> : null}
      {!isOwner ? <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice> : null}
      <PricingCards plans={plans} action={(p) => p.code === current?.code
        ? <div className="rounded-xl bg-ok-soft py-2 text-center text-sm font-medium text-ok">{t("pricing.currentPlan")}</div>
        : <PlanButton orgId={org!.org_id} plan={p.code} label={t("fleet.changePlan", { plan: p.name })} disabled={!isOwner || requested?.code === p.code} />} />
    </div>
  );
}
