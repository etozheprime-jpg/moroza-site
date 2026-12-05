import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader, Table } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { UserControls } from "@/components/app/admin-client";
import { fmtDate } from "@/components/app/shared";

export default async function AdminUsers({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { s, denied } = await adminGuard("users");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const q = ((await searchParams).q ?? "").trim().slice(0, 60).replace(/[%,()]/g, "");
  const supabase = await createClient();
  let query = supabase.from("profiles").select("id, full_name, phone, locale, blocked_at, blocked_reason, created_at, is_demo, roles:user_roles(role), admin:admin_users(role)").order("created_at", { ascending: false }).limit(100);
  if (q) query = query.ilike("full_name", `%${q}%`);
  const { data } = await query;
  return (
    <div>
      <PageHeader title={t("admin.users")} />
      <form className="mb-4 flex max-w-md gap-2"><Input name="q" defaultValue={q} placeholder={t("admin.searchUsers")} /><Button type="submit" variant="secondary">{t("common.search")}</Button></form>
      <Table head={[t("auth.fullName"), t("app.addRole"), t("common.status"), t("deal.created"), t("common.actions")]}>
        {(data ?? []).map((u) => {
          const roles = (u.roles as unknown as { role: string }[]) ?? [];
          const admin = (u.admin as unknown as { role: string } | { role: string }[] | null);
          const adminRole = Array.isArray(admin) ? admin[0]?.role ?? null : admin?.role ?? null;
          return (
            <tr key={u.id}>
              <td className="px-4 py-3"><div className="font-medium">{u.full_name}</div><div className="text-xs text-muted">{u.phone ?? ""} · {u.locale.toUpperCase()}</div></td>
              <td className="px-4 py-3"><div className="flex flex-wrap gap-1">{roles.map((r) => <Badge key={r.role}>{r.role}</Badge>)}{adminRole ? <Badge tone="ink">{t(`admin.role.${adminRole as "admin"}`)}</Badge> : null}{u.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}</div></td>
              <td className="px-4 py-3">{u.blocked_at ? <Badge tone="bad" title={u.blocked_reason ?? ""}>{t("admin.block")}</Badge> : <Badge tone="ok">OK</Badge>}</td>
              <td className="px-4 py-3 tabular">{fmtDate(u.created_at, locale)}</td>
              <td className="px-4 py-3">{u.id !== s!.userId ? <UserControls id={u.id} blocked={!!u.blocked_at} adminRole={adminRole} canSetRole={s!.adminRole === "super_admin"} /> : null}</td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
