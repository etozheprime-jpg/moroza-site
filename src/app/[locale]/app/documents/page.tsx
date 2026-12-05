import { getTranslations, setRequestLocale } from "next-intl/server";
import { FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { EmptyState, PageHeader, Table } from "@/components/ui/misc";
import { fmtDate } from "@/components/app/shared";

export default async function DocumentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const supabase = await createClient();
  const { data } = await supabase.from("deal_documents").select("id, file_name, kind, created_at, size_bytes, deal:deals!inner(number, customer_id)").eq("deal.customer_id", s.userId).order("created_at", { ascending: false });
  const docs = (data ?? []) as unknown as { id: string; file_name: string; kind: string; created_at: string; size_bytes: number; deal: { number: string } }[];
  return (
    <div>
      <PageHeader title={t("app.documents")} />
      {docs.length === 0 ? <EmptyState icon={<FileText className="size-6" />} title={t("app.noDocuments")} text={t("app.noDocumentsText")} /> : (
        <Table head={[t("common.details"), t("deal.type"), t("deal.title", { number: "" }).trim(), t("common.date")]}>
          {docs.map((d) => (
            <tr key={d.id}>
              <td className="px-4 py-3 font-medium">{d.file_name}</td>
              <td className="px-4 py-3">{t(`deal.docKind.${d.kind}` as "deal.docKind.other")}</td>
              <td className="px-4 py-3"><Link href={{ pathname: "/app/deals/[number]", params: { number: d.deal.number } }} className="text-brand">{d.deal.number}</Link></td>
              <td className="px-4 py-3 tabular">{fmtDate(d.created_at, locale)}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
