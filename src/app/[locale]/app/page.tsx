import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Bell, CarFront, Handshake } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getObligations, listDeals, summarize } from "@/lib/data/deals";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/domain/money";
import { isOpenRequest } from "@/lib/domain/deal";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader, StatCard } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { DealStatusBadge, OBL_TONE, fmtDate, fmtDateTime } from "@/components/app/shared";
import { notificationHref, notificationText } from "@/components/app/notification-text";

export default async function Dashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  // company-only or seller-only accounts land on their own dashboards
  if (!s.roles.includes("driver")) {
    if (s.memberships.length) redirect({ href: "/app/fleet", locale });
    redirect({ href: "/app/listings", locale });
  }
  const t = await getTranslations();
  const deals = await listDeals({ customerId: s.userId });
  const active = deals.filter((d) => d.status === "active");
  const obligations = await getObligations(active.map((d) => d.id));
  const sum = summarize(obligations);
  const upcoming = obligations.filter((o) => !o.cancelled_at && ["overdue", "due_soon", "upcoming", "partial"].includes(o.state)).slice(0, 5);
  const requests = deals.filter((d) => isOpenRequest(d.status));
  const supabase = await createClient();
  const { data: notes } = await supabase.from("notifications").select("*").eq("user_id", s.userId).order("created_at", { ascending: false }).limit(6);
  const tn = await getTranslations("notify");
  const ts = await getTranslations("deal.status");
  const numberOf = new Map(deals.map((d) => [d.id, d.number]));
  const m = (c: number) => formatMoney(c, locale);

  return (
    <div className="space-y-8">
      <PageHeader title={t("app.hello", { name: s.profile.full_name.split(" ")[0] || "" })} actions={<Button asChild><Link href="/cars"><CarFront className="size-4" />{t("app.findCar")}</Link></Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("app.activeDeals")} value={active.length} />
        <StatCard label={t("app.requestsStatus")} value={requests.length} />
        <StatCard label={t("app.totalObligations")} value={m(sum.outstanding)} hint={t("deal.summary.scheduled") + ": " + m(sum.scheduled)} />
        <StatCard label={t("deal.summary.overdue")} value={m(sum.overdue)} tone={sum.overdue > 0 ? "bad" : undefined} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t("app.nextPayments")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/app/payments">{t("common.viewAll")}<ArrowRight className="size-4" /></Link></Button></CardHeader>
          <CardBody>
            {upcoming.length ? (
              <ul className="divide-y divide-border">
                {upcoming.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <div className="font-medium">{t(`deal.obligation.${o.kind}` as "deal.obligation.rent")} · <span className="text-muted">{numberOf.get(o.deal_id)}</span></div>
                      <div className="text-xs text-muted">{fmtDate(o.due_date, locale)}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold tabular">{m(o.amount_cents - o.providerPaid - o.reported)}</div>
                      <Badge tone={OBL_TONE[o.state]}>{t(`deal.state.${o.state}`)}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">{t("app.noPayments")}</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("app.myDeals")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/app/deals">{t("common.viewAll")}<ArrowRight className="size-4" /></Link></Button></CardHeader>
          <CardBody>
            {deals.length ? (
              <ul className="divide-y divide-border">
                {deals.slice(0, 6).map((d) => (
                  <li key={d.id}>
                    <Link href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-brand">
                      <div className="min-w-0">
                        <div className="truncate font-medium">{d.listing?.title}</div>
                        <div className="text-xs text-muted">{d.number} · {d.org?.name ?? t("catalog.privateSeller")}</div>
                      </div>
                      <DealStatusBadge status={d.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <EmptyState icon={<Handshake className="size-6" />} title={t("app.noDeals")} text={t("app.noDealsText")} action={<Button asChild><Link href="/cars">{t("app.findCar")}</Link></Button>} />}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("app.recentActivity")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/app/notifications">{t("common.viewAll")}<ArrowRight className="size-4" /></Link></Button></CardHeader>
        <CardBody>
          {notes?.length ? (
            <ul className="space-y-3">
              {notes.map((n) => (
                <li key={n.id} className="flex gap-3 text-sm">
                  <Bell className={`mt-0.5 size-4 shrink-0 ${n.read_at ? "text-subtle" : "text-brand"}`} />
                  <div className="min-w-0 flex-1">{n.link ? <Link href={notificationHref(n.link) as never} className="hover:text-brand">{notificationText(tn as never, ts as never, n, locale)}</Link> : notificationText(tn as never, ts as never, n, locale)}</div>
                  <span className="shrink-0 text-xs text-subtle">{fmtDateTime(n.created_at, locale)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">{t("app.noNotifications")}</p>}
        </CardBody>
      </Card>
    </div>
  );
}
