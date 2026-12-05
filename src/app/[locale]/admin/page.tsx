import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/domain/money";
import { Notice, PageHeader, StatCard } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { IncomeChart } from "@/components/app/income-chart";

export default async function AdminHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("overview");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations("admin");
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const head = { count: "exact" as const, head: true };
  const [users, orgs, live, pending, active, reports, { data: obs }, { data: fees }, { data: allObs }] = await Promise.all([
    supabase.from("profiles").select("id", head),
    supabase.from("organizations").select("id", head),
    supabase.from("listings").select("id", head).eq("status", "approved"),
    supabase.from("listings").select("id", head).eq("status", "pending"),
    supabase.from("deals").select("id", head).eq("status", "active"),
    supabase.from("reports").select("id", head).in("status", ["open", "in_review"]),
    supabase.from("payment_obligations").select("amount_cents").is("cancelled_at", null).gte("due_date", since).lte("due_date", new Date().toISOString().slice(0, 10)),
    supabase.from("platform_fees").select("amount_cents, status"),
    supabase.from("payment_obligations").select("amount_cents, due_date").is("cancelled_at", null),
  ]);
  const gmv = (obs ?? []).reduce((a, o) => a + o.amount_cents, 0);
  const feeSum = (fees ?? []).filter((f) => f.status !== "waived").reduce((a, f) => a + f.amount_cents, 0);
  const months: { key: string; scheduled: number; received: number }[] = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push({ key: d.toISOString().slice(0, 7), scheduled: 0, received: 0 }); }
  for (const o of allObs ?? []) { const mo = months.find((m) => m.key === o.due_date.slice(0, 7)); if (mo) mo.scheduled += o.amount_cents; }
  return (
    <div className="space-y-6">
      <PageHeader title={t("overview")} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("kpi.users")} value={users.count ?? 0} />
        <StatCard label={t("kpi.orgs")} value={orgs.count ?? 0} />
        <StatCard label={t("kpi.liveListings")} value={live.count ?? 0} />
        <StatCard label={t("kpi.pending")} value={<Link href="/admin/listings" className="hover:text-brand">{pending.count ?? 0}</Link>} tone={(pending.count ?? 0) > 0 ? "warn" : undefined} />
        <StatCard label={t("kpi.activeDeals")} value={active.count ?? 0} />
        <StatCard label={t("kpi.gmv")} value={formatMoney(gmv, locale)} />
        <StatCard label={t("kpi.fees")} value={formatMoney(feeSum, locale)} />
        <StatCard label={t("kpi.openReports")} value={<Link href="/admin/reports" className="hover:text-brand">{reports.count ?? 0}</Link>} tone={(reports.count ?? 0) > 0 ? "bad" : undefined} />
      </div>
      <Card><CardHeader><CardTitle>{t("kpi.gmv")}</CardTitle></CardHeader><CardBody><IncomeChart data={months} labels={{ scheduled: t("kpi.gmv"), received: "—" }} /></CardBody></Card>
    </div>
  );
}
