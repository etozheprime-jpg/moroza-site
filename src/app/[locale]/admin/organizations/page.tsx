import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader, Table } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrgStatusButtons, VerificationButtons } from "@/components/app/admin-client";
import { fmtDate } from "@/components/app/shared";

export default async function AdminOrgs({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { s, denied } = await adminGuard("organizations");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: queue }, { data: orgs }] = await Promise.all([
    supabase.from("verification_requests").select("*, org:organizations(name, slug, company_code, vat_code)").eq("status", "pending").order("created_at"),
    supabase.from("organizations").select("id, name, slug, kind, status, plan_code, company_code, created_at, is_demo").order("created_at", { ascending: false }).limit(200),
  ]);
  const isAdmin = s!.adminRole === "admin" || s!.adminRole === "super_admin";
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.organizations")} />
      <Card>
        <CardHeader><CardTitle>{t("admin.verificationQueue")}</CardTitle><Badge tone={queue?.length ? "warn" : "neutral"}>{queue?.length ?? 0}</Badge></CardHeader>
        <CardBody>
          {queue?.length ? (
            <ul className="space-y-4">
              {queue.map((r) => {
                const o = r.org as unknown as { name: string; slug: string; company_code: string | null; vat_code: string | null };
                return (
                  <li key={r.id} className="grid gap-3 rounded-xl border border-border p-3 lg:grid-cols-[1fr_320px]">
                    <div className="text-sm">
                      <Link href={{ pathname: "/fleets/[slug]", params: { slug: o.slug } }} target="_blank" className="font-semibold hover:text-brand">{o.name}</Link>
                      <div className="text-muted">{t("fleet.companyCode")}: {o.company_code ?? "—"} · {t("fleet.vatCode")}: {o.vat_code ?? "—"} · {fmtDate(r.created_at, locale)}</div>
                      {r.note ? <p className="mt-1">{r.note}</p> : null}
                    </div>
                    <VerificationButtons id={r.id} docs={r.document_paths} />
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted">{t("common.noResults")}</p>}
        </CardBody>
      </Card>
      <Table head={[t("fleet.name"), t("fleet.kind"), t("common.status"), t("app.subscription"), t("deal.created"), ""]}>
        {(orgs ?? []).map((o) => (
          <tr key={o.id}>
            <td className="px-4 py-3 font-medium"><Link href={{ pathname: "/fleets/[slug]", params: { slug: o.slug } }} target="_blank" className="hover:text-brand">{o.name}</Link>{o.is_demo ? <Badge className="ml-2">{t("common.demoTag")}</Badge> : null}</td>
            <td className="px-4 py-3">{t(o.kind === "dealer" ? "fleet.kindDealer" : "fleet.kindFleet")}</td>
            <td className="px-4 py-3"><Badge tone={o.status === "verified" ? "ok" : o.status === "suspended" ? "bad" : o.status === "pending" ? "warn" : "neutral"}>{t(`fleet.verificationStatus.${o.status}`)}</Badge></td>
            <td className="px-4 py-3 uppercase">{o.plan_code}</td>
            <td className="px-4 py-3 tabular">{fmtDate(o.created_at, locale)}</td>
            <td className="px-4 py-3">{isAdmin ? <OrgStatusButtons id={o.id} status={o.status} /> : null}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
