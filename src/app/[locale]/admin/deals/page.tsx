import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader, Table } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { DealStatusBadge, fmtDate } from "@/components/app/shared";
import type { DealStatus } from "@/lib/domain/types";

export default async function AdminDeals({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("deals");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const supabase = await createClient();
  const { data } = await supabase.from("deals").select("id, number, status, offer_type, created_at, updated_at, is_demo, pending_version, listing:listings(title), org:organizations(name), customer:profiles!deals_customer_id_fkey(full_name)").order("updated_at", { ascending: false }).limit(200);
  return (
    <div>
      <PageHeader title={t("admin.deals")} />
      <Table head={["№", t("deal.car"), t("deal.customer"), t("deal.provider"), t("common.status"), t("deal.created")]}>
        {(data ?? []).map((d) => (
          <tr key={d.id}>
            <td className="px-4 py-3 font-mono text-xs"><Link href={{ pathname: "/app/deals/[number]", params: { number: d.number } }} className="text-brand">{d.number}</Link>{d.is_demo ? <Badge className="ml-2">{t("common.demoTag")}</Badge> : null}</td>
            <td className="px-4 py-3">{(d.listing as unknown as { title: string } | null)?.title}</td>
            <td className="px-4 py-3">{(d.customer as unknown as { full_name: string } | null)?.full_name}</td>
            <td className="px-4 py-3">{(d.org as unknown as { name: string } | null)?.name ?? t("catalog.privateSeller")}</td>
            <td className="px-4 py-3"><DealStatusBadge status={d.status as DealStatus} /></td>
            <td className="px-4 py-3 tabular">{fmtDate(d.created_at, locale)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
