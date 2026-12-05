import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Building2, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { getFleetOverview } from "@/lib/data/fleet";
import { formatMoney } from "@/lib/domain/money";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader, StatCard } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { DealStatusBadge, fmtDate } from "@/components/app/shared";
import { IncomeChart } from "@/components/app/income-chart";

export default async function FleetDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const org = await getActiveOrg(s);
  if (!org) {
    return (
      <div className="max-w-xl">
        <EmptyState icon={<Building2 className="size-6" />} title={t("fleet.noOrgTitle")} text={t("fleet.noOrgText")} action={<Button asChild><Link href="/app/fleet/new">{t("app.becomeFleet")}</Link></Button>} />
      </div>
    );
  }
  const o = await getFleetOverview(org.org_id);
  const m = (c: number) => formatMoney(c, locale);
  return (
    <div className="space-y-6">
      <PageHeader title={org.org.name} eyebrow={t("app.fleet")}
        subtitle={<Badge tone={org.org.status === "verified" ? "ok" : org.org.status === "pending" ? "warn" : "neutral"}>{t(`fleet.verificationStatus.${org.org.status}` as "fleet.verificationStatus.verified")}</Badge> as never}
        actions={<Button asChild><Link href="/app/listings/new"><Plus className="size-4" />{t("fleet.addCar")}</Link></Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
        <StatCard label={t("fleet.stats.cars")} value={o.cars} />
        <StatCard label={t("fleet.stats.free")} value={o.free} />
        <StatCard label={t("fleet.stats.inRent")} value={o.inRent} />
        <StatCard label={t("fleet.stats.onBuyout")} value={o.onBuyout} />
        <StatCard label={t("fleet.stats.requests")} value={o.requests.length} tone={o.requests.length ? "warn" : undefined} />
        <StatCard label={t("fleet.stats.activeDeals")} value={o.activeDeals} />
        <StatCard label={t("fleet.stats.income30")} value={m(o.income30)} tone="ok" />
        <StatCard label={t("fleet.stats.fees")} value={m(o.feesExpected)} />
        <StatCard label={t("fleet.stats.overdue")} value={m(o.overdue)} tone={o.overdue ? "bad" : undefined} />
        <StatCard label={t("fleet.stats.views30")} value={o.views30} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader><CardTitle>{t("fleet.incomeChart")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/app/fleet/finance">{t("app.finance")}<ArrowRight className="size-4" /></Link></Button></CardHeader>
          <CardBody><IncomeChart data={o.months} labels={{ scheduled: t("fleet.chartScheduled"), received: t("fleet.chartReceived") }} /></CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("fleet.newRequests")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href={{ pathname: "/app/deals", query: { side: "org", filter: "open" } }}>{t("common.viewAll")}<ArrowRight className="size-4" /></Link></Button></CardHeader>
          <CardBody>
            {o.requests.length ? (
              <ul className="divide-y divide-border">
                {o.requests.slice(0, 6).map((d) => (
                  <li key={d.id}>
                    <Link href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-brand">
                      <div className="min-w-0"><div className="truncate font-medium">{d.customer?.full_name}</div><div className="truncate text-xs text-muted">{d.listing?.title} · {fmtDate(d.created_at, locale)}</div></div>
                      <DealStatusBadge status={d.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">{t("app.noDeals")}</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
