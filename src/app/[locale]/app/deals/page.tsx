import { getTranslations, setRequestLocale } from "next-intl/server";
import { Handshake } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { listDeals, type DealListItem } from "@/lib/data/deals";
import { isClosed, isOpenRequest } from "@/lib/domain/deal";
import { EmptyState, PageHeader, Table } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { DealStatusBadge, fmtDate } from "@/components/app/shared";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ side?: string; filter?: string }> };

export default async function DealsPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const s = (await getSession())!;
  const t = await getTranslations();
  const org = await getActiveOrg(s);
  const sides = [
    ...(s.roles.includes("driver") ? [["customer", t("app.roleDriver")] as const] : []),
    ...(org ? [["org", org.org.name] as const] : []),
    ...(s.roles.includes("seller") ? [["seller", t("app.roleSeller")] as const] : []),
  ];
  const side = sides.find(([k]) => k === sp.side)?.[0] ?? sides[0]?.[0] ?? "customer";
  const deals: DealListItem[] = side === "org" && org ? await listDeals({ orgId: org.org_id })
    : side === "seller" ? await listDeals({ sellerId: s.userId }) : await listDeals({ customerId: s.userId });
  const filter = sp.filter ?? "all";
  const shown = deals.filter((d) => filter === "all" || (filter === "open" && isOpenRequest(d.status)) || (filter === "active" && d.status === "active") || (filter === "closed" && isClosed(d.status)));
  const tab = (active: boolean) => cn("rounded-lg px-3 py-1.5 text-sm font-medium", active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink");

  return (
    <div>
      <PageHeader title={t("app.myDeals")} />
      <div className="mb-4 flex flex-wrap gap-3">
        {sides.length > 1 ? (
          <div className="inline-flex rounded-xl bg-surface-2 p-1">
            {sides.map(([k, label]) => <Link key={k} href={{ pathname: "/app/deals", query: { side: k } }} className={tab(side === k)}>{label}</Link>)}
          </div>
        ) : null}
        <div className="inline-flex rounded-xl bg-surface-2 p-1">
          {(["all", "open", "active", "closed"] as const).map((f) => (
            <Link key={f} href={{ pathname: "/app/deals", query: { side, filter: f } }} className={tab(filter === f)}>
              {t(`deal.listFilters.${f}`)} <span className="text-subtle tabular">{f === "all" ? deals.length : deals.filter((d) => (f === "open" ? isOpenRequest(d.status) : f === "active" ? d.status === "active" : isClosed(d.status))).length}</span>
            </Link>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={<Handshake className="size-6" />} title={t("app.noDeals")} text={side === "customer" ? t("app.noDealsText") : undefined} />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {shown.map((d) => (
              <Link key={d.id} href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="block rounded-2xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3"><div className="font-medium">{d.listing?.title}</div><DealStatusBadge status={d.status} /></div>
                <div className="mt-1 text-xs text-muted">{d.number} · {side === "customer" ? d.org?.name ?? t("catalog.privateSeller") : d.customer?.full_name} · {fmtDate(d.updated_at, locale)}</div>
              </Link>
            ))}
          </div>
          <Table className="hidden md:block" head={["№", t("deal.car"), t("deal.type"), side === "customer" ? t("deal.provider") : t("deal.customer"), t("common.status"), t("deal.startDate"), ""]}>
            {shown.map((d) => (
              <tr key={d.id} className="hover:bg-surface-2/60">
                <td className="px-4 py-3 font-mono text-xs">{d.number}{d.is_demo ? <Badge className="ml-2">{t("common.demoTag")}</Badge> : null}</td>
                <td className="px-4 py-3 font-medium">{d.listing?.title}</td>
                <td className="px-4 py-3">{t(`offer.${d.offer_type}`)}</td>
                <td className="px-4 py-3">{side === "customer" ? d.org?.name ?? t("catalog.privateSeller") : d.customer?.full_name}</td>
                <td className="px-4 py-3"><DealStatusBadge status={d.status} />{d.pending_version ? <Badge tone="warn" className="ml-1">v{d.pending_version}</Badge> : null}</td>
                <td className="px-4 py-3 tabular">{fmtDate(d.start_date, locale)}</td>
                <td className="px-4 py-3 text-right"><Link href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="font-medium text-brand">{t("common.seeDetails")}</Link></td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </div>
  );
}
