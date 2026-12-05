import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader, Table } from "@/components/ui/misc";
import { fmtDateTime } from "@/components/app/shared";

export default async function AdminAudit({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("audit");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations("admin");
  const supabase = await createClient();
  const { data } = await supabase.from("admin_audit_log").select("*, admin:profiles(full_name)").order("created_at", { ascending: false }).limit(200);
  return (
    <div>
      <PageHeader title={t("audit")} />
      <Table head={[t("auditAdmin"), t("auditAction"), t("auditTarget"), ""]}>
        {(data ?? []).map((a) => (
          <tr key={a.id}>
            <td className="px-4 py-3">{(a.admin as unknown as { full_name: string } | null)?.full_name ?? "system"}</td>
            <td className="px-4 py-3 font-mono text-xs">{a.action}</td>
            <td className="px-4 py-3 font-mono text-xs">{a.target_type}:{a.target_id?.slice(0, 8)}</td>
            <td className="px-4 py-3 text-xs text-muted">{fmtDateTime(a.created_at, locale)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
