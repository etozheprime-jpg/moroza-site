import { getTranslations, setRequestLocale } from "next-intl/server";
import { CreditCard } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getObligations, listDeals, summarize } from "@/lib/data/deals";
import { formatMoney } from "@/lib/domain/money";
import { EmptyState, PageHeader, StatCard, Table, Notice } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { OBL_TONE, fmtDate } from "@/components/app/shared";

export default async function PaymentsPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const deals = await listDeals({ customerId: s.userId });
  const ids = deals.filter((d) => d.status === "active" || d.status === "completed").map((d) => d.id);
  const obligations = await getObligations(ids);
  const sum = summarize(obligations);
  const byId = new Map(deals.map((d) => [d.id, d]));
  const live = obligations.filter((o) => !o.cancelled_at);
  const upcoming = live.filter((o) => ["overdue", "due_soon", "upcoming", "partial"].includes(o.state));
  const history = live.filter((o) => ["paid", "reported"].includes(o.state)).reverse();
  const m = (c: number) => formatMoney(c, locale);
  const rows = (list: typeof live) => list.map((o) => (
    <tr key={o.id}>
      <td className="px-4 py-3 tabular">{fmtDate(o.due_date, locale)}</td>
      <td className="px-4 py-3"><Link href={{ pathname: "/app/deals/[number]", params: { number: byId.get(o.deal_id)!.number } }} className="font-medium text-brand">{byId.get(o.deal_id)?.number}</Link><div className="text-xs text-muted">{byId.get(o.deal_id)?.listing?.title}</div></td>
      <td className="px-4 py-3">{t(`deal.obligation.${o.kind}` as "deal.obligation.rent")}</td>
      <td className="px-4 py-3 text-right tabular">{m(o.amount_cents)}</td>
      <td className="px-4 py-3"><Badge tone={OBL_TONE[o.state]}>{t(`deal.state.${o.state}`)}</Badge></td>
    </tr>
  ));
  const head = [t("common.date"), t("deal.title", { number: "" }).replace(/\s+$/, ""), t("deal.type"), t("common.amount"), t("common.status")];
  return (
    <div className="space-y-8">
      <PageHeader title={t("app.payments")} />
      {(await searchParams).paid ? <Notice tone="ok">{t("deal.state.paid")}</Notice> : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("deal.summary.scheduled")} value={m(sum.scheduled)} />
        <StatCard label={t("deal.summary.paid")} value={m(sum.paid)} tone="ok" />
        <StatCard label={t("deal.summary.reported")} value={m(sum.reported)} />
        <StatCard label={t("deal.summary.outstanding")} value={m(sum.outstanding)} tone={sum.overdue ? "bad" : undefined} hint={sum.overdue ? `${t("deal.summary.overdue")}: ${m(sum.overdue)}` : undefined} />
      </div>
      <Notice tone="neutral">{t("deal.payNotConnected")}</Notice>
      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("app.schedule")}</h2>
        {upcoming.length ? <Table head={head}>{rows(upcoming)}</Table> : <EmptyState icon={<CreditCard className="size-6" />} title={t("app.noPayments")} />}
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("app.paymentHistory")}</h2>
        {history.length ? <Table head={head}>{rows(history)}</Table> : <p className="text-sm text-muted">—</p>}
      </section>
    </div>
  );
}
