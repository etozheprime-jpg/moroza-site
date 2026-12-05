import { getTranslations, setRequestLocale } from "next-intl/server";
import { Download } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { canManage, getActiveOrg } from "@/lib/data/org";
import { getObligations, listDeals, summarize } from "@/lib/data/deals";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/domain/money";
import { Button } from "@/components/ui/button";
import { Notice, PageHeader, StatCard, Table } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { OBL_TONE, fmtDate } from "@/components/app/shared";

export default async function FinancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const org = await getActiveOrg(s);
  if (!org) redirect({ href: "/app/fleet", locale });
  const t = await getTranslations();
  if (!canManage(org!.role)) return <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice>;
  const deals = await listDeals({ orgId: org!.org_id });
  const obligations = await getObligations(deals.filter((d) => d.status === "active" || d.status === "completed").map((d) => d.id));
  const sum = summarize(obligations);
  const supabase = await createClient();
  const { data: fees } = await supabase.from("platform_fees").select("amount_cents, status").eq("org_id", org!.org_id);
  const feeBy = (st: string[]) => (fees ?? []).filter((f) => st.includes(f.status)).reduce((a, f) => a + f.amount_cents, 0);
  const byId = new Map(deals.map((d) => [d.id, d]));
  const m = (c: number) => formatMoney(c, locale);
  const today = new Date().toISOString().slice(0, 10);
  const rows = obligations.filter((o) => !o.cancelled_at && (o.due_date <= today || o.state !== "upcoming")).reverse().slice(0, 60);
  return (
    <div className="space-y-6">
      <PageHeader title={t("fleet.financeTitle")} subtitle={org!.org.name} actions={<Button asChild variant="secondary"><a href={`/api/export/finance?org=${org!.org_id}`}><Download className="size-4" />{t("fleet.exportCsv")}</a></Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label={t("deal.summary.scheduled")} value={m(sum.scheduled)} />
        <StatCard label={t("deal.summary.paid")} value={m(sum.paid)} tone="ok" />
        <StatCard label={t("deal.summary.reported")} value={m(sum.reported)} />
        <StatCard label={t("deal.summary.overdue")} value={m(sum.overdue)} tone={sum.overdue ? "bad" : undefined} />
        <StatCard label={t("deal.fee")} value={m(feeBy(["expected", "accrued", "invoiced"]))} hint={`${t("deal.state.paid")}: ${m(feeBy(["paid"]))}`} />
      </div>
      <Notice tone="neutral">{t("fleet.financeHint")} {t("deal.feeHint")}</Notice>
      <Table head={[t("common.date"), "№", t("deal.customer"), t("deal.type"), t("common.amount"), t("common.status")]}>
        {rows.map((o) => {
          const d = byId.get(o.deal_id)!;
          return (
            <tr key={o.id}>
              <td className="px-4 py-3 tabular">{fmtDate(o.due_date, locale)}</td>
              <td className="px-4 py-3"><Link href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="text-brand">{d.number}</Link></td>
              <td className="px-4 py-3">{d.customer?.full_name}</td>
              <td className="px-4 py-3">{t(`deal.obligation.${o.kind}` as "deal.obligation.rent")}</td>
              <td className="px-4 py-3 text-right tabular">{m(o.amount_cents)}</td>
              <td className="px-4 py-3"><Badge tone={OBL_TONE[o.state]}>{t(`deal.state.${o.state}`)}</Badge></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
