import { getTranslations, setRequestLocale } from "next-intl/server";
import { Users } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { listDeals } from "@/lib/data/deals";
import { EmptyState, PageHeader, Table } from "@/components/ui/misc";
import { DealStatusBadge, fmtDate } from "@/components/app/shared";

export default async function ClientsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const org = await getActiveOrg(s);
  if (!org) redirect({ href: "/app/fleet", locale });
  const t = await getTranslations();
  const deals = await listDeals({ orgId: org!.org_id });
  const clients = new Map<string, { name: string; deals: typeof deals }>();
  for (const d of deals) {
    const c = clients.get(d.customer_id) ?? { name: d.customer?.full_name ?? "—", deals: [] };
    c.deals.push(d); clients.set(d.customer_id, c);
  }
  return (
    <div>
      <PageHeader title={t("fleet.clientsTitle")} subtitle={org!.org.name} />
      {clients.size === 0 ? <EmptyState icon={<Users className="size-6" />} title={t("app.noDeals")} /> : (
        <Table head={[t("deal.customer"), t("app.myDeals"), t("common.status"), t("deal.created")]}>
          {[...clients.entries()].map(([id, c]) => {
            const latest = c.deals[0];
            return (
              <tr key={id}>
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">{t("fleet.clientDeals", { count: c.deals.length })} · {c.deals.map((d) => <Link key={d.id} href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="mr-2 text-brand">{d.number}</Link>)}</td>
                <td className="px-4 py-3"><DealStatusBadge status={latest.status} /></td>
                <td className="px-4 py-3 tabular">{fmtDate(latest.created_at, locale)}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}
