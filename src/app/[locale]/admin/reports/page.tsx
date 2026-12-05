import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { listingSlug } from "@/lib/domain/slug";
import { EmptyState, Notice, PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReportControls } from "@/components/app/admin-client";
import { fmtDateTime } from "@/components/app/shared";

export default async function AdminReports({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("reports");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: reports }, { data: contacts }] = await Promise.all([
    supabase.from("reports").select("*, reporter:profiles!reports_reporter_id_fkey(full_name)").order("created_at", { ascending: false }).limit(100),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  const listingIds = (reports ?? []).filter((r) => r.target_type === "listing").map((r) => r.target_id);
  const { data: listings } = listingIds.length ? await supabase.from("listings").select("id, title").in("id", listingIds) : { data: [] };
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.reports")} />
      {!reports?.length ? <EmptyState title={t("common.noResults")} /> : (
        <ul className="space-y-3">
          {reports.map((r) => {
            const l = listings?.find((x) => x.id === r.target_id);
            return (
              <li key={r.id} className="grid gap-3 rounded-2xl border border-border bg-surface p-4 lg:grid-cols-[1fr_320px]">
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={r.status === "open" ? "bad" : r.status === "in_review" ? "warn" : "neutral"}>{t(`admin.reportStatus.${r.status}`)}</Badge>
                    <Badge>{t(`reportReason.${r.reason as "other"}`)}</Badge>
                    <span className="text-muted">{fmtDateTime(r.created_at, locale)} · {(r.reporter as unknown as { full_name: string })?.full_name}</span>
                  </div>
                  {l ? <Link href={{ pathname: "/cars/[slug]", params: { slug: listingSlug(l) } }} target="_blank" className="font-medium text-brand">{l.title}</Link> : <div className="font-mono text-xs">{r.target_type}: {r.target_id}</div>}
                  <p>{r.details}</p>
                  {r.resolution ? <p className="text-muted">{t("admin.resolution")}: {r.resolution}</p> : null}
                </div>
                <ReportControls id={r.id} status={r.status} />
              </li>
            );
          })}
        </ul>
      )}
      <Card><CardHeader><CardTitle>{t("admin.contactMessages")}</CardTitle></CardHeader>
        <CardBody>{contacts?.length ? <ul className="divide-y divide-border text-sm">{contacts.map((c) => <li key={c.id} className="py-3"><div className="font-medium">{c.name} · <a className="text-brand" href={`mailto:${c.email}`}>{c.email}</a> · <Badge>{c.topic}</Badge></div><p className="mt-1 whitespace-pre-line text-muted">{c.message}</p><div className="text-xs text-subtle">{fmtDateTime(c.created_at, locale)}</div></li>)}</ul> : <p className="text-sm text-muted">{t("common.noResults")}</p>}</CardBody>
      </Card>
    </div>
  );
}
