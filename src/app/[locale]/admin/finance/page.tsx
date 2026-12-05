import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { formatMoney, centsToInput } from "@/lib/domain/money";
import { getPaymentProvider } from "@/lib/payments";
import { Notice, PageHeader, StatCard, Table } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommissionRow, SubscriptionControls } from "@/components/app/admin-client";
import { fmtDate } from "@/components/app/shared";

export default async function AdminFinance({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("finance");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: rules }, { data: subs }, { data: plans }, { data: payments }, { data: fees }, { data: outbox }] = await Promise.all([
    supabase.from("commission_rules").select("*").order("offer_type"),
    supabase.from("subscriptions").select("*, org:organizations(name)").order("updated_at", { ascending: false }),
    supabase.from("plans").select("code, name").order("sort"),
    supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("platform_fees").select("amount_cents, status"),
    supabase.from("email_outbox").select("status"),
  ]);
  const by = (s: string) => (fees ?? []).filter((f) => f.status === s).reduce((a, f) => a + f.amount_cents, 0);
  const m = (c: number) => formatMoney(c, locale);
  const outboxCount = (s: string) => (outbox ?? []).filter((o) => o.status === s).length;
  const provider = getPaymentProvider();
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.finance")} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={`${t("admin.fees")} · expected`} value={m(by("expected"))} />
        <StatCard label={`${t("admin.fees")} · accrued`} value={m(by("accrued"))} tone="ok" />
        <StatCard label={`${t("admin.fees")} · waived`} value={m(by("waived"))} hint={t("pricing.commissionNote")} />
        <StatCard label={t("admin.payments")} value={payments?.length ?? 0} hint={provider ? provider.id : t("common.notConnected")} />
      </div>
      <Card>
        <CardHeader><CardTitle>{t("admin.commissionRules")}</CardTitle></CardHeader>
        <CardBody className="space-y-4">
          {(rules ?? []).map((r) => <CommissionRow key={r.offer_type} offer={r.offer_type} label={t(`offer.${r.offer_type}`)} rate={String(r.rate_bp / 100)} fixed={centsToInput(r.fixed_cents)} cap={r.cap_cents == null ? "" : centsToInput(r.cap_cents)} />)}
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>{t("admin.subscriptions")}</CardTitle></CardHeader>
        <CardBody>
          <Table head={[t("fleet.name"), t("app.subscription"), t("common.status"), "→", ""]}>
            {(subs ?? []).map((s) => (
              <tr key={s.org_id}>
                <td className="px-4 py-3">{(s.org as unknown as { name: string })?.name}</td>
                <td className="px-4 py-3 uppercase">{s.plan_code}</td>
                <td className="px-4 py-3"><Badge tone={s.status === "active" ? "ok" : "warn"}>{s.status}</Badge>{s.current_period_end ? <span className="ml-2 text-xs text-muted">{fmtDate(s.current_period_end, locale)}</span> : null}</td>
                <td className="px-4 py-3">{s.requested_plan_code ? <Badge tone="warn">{s.requested_plan_code.toUpperCase()}</Badge> : "—"}</td>
                <td className="px-4 py-3"><SubscriptionControls orgId={s.org_id} plans={plans ?? []} requested={s.requested_plan_code} /></td>
              </tr>
            ))}
          </Table>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>{t("admin.payments")}</CardTitle></CardHeader>
        <CardBody>{payments?.length ? (
          <Table head={[t("common.date"), "Provider", t("common.amount"), t("common.status")]}>
            {payments.map((p) => <tr key={p.id}><td className="px-4 py-3">{fmtDate(p.created_at, locale)}</td><td className="px-4 py-3">{p.provider}</td><td className="px-4 py-3 tabular">{m(p.amount_cents)}</td><td className="px-4 py-3">{p.status}</td></tr>)}
          </Table>
        ) : <Notice tone="neutral">{t("admin.noPayments")}</Notice>}</CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>{t("admin.emailOutbox")}</CardTitle></CardHeader>
        <CardBody className="flex flex-wrap gap-2 text-sm">
          {["queued", "sent", "failed", "not_configured", "skipped"].map((s) => <Badge key={s}>{s}: {outboxCount(s)}</Badge>)}
        </CardBody>
      </Card>
    </div>
  );
}
