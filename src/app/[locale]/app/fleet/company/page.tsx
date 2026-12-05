import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { canManage, getActiveOrg } from "@/lib/data/org";
import { getCities } from "@/lib/data/manage";
import { createClient } from "@/lib/supabase/server";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Notice, PageHeader } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { EditOrgForm, VerificationForm } from "@/components/app/org-forms";
import { fmtDate } from "@/components/app/shared";

export default async function CompanyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const org = await getActiveOrg(s);
  if (!org) redirect({ href: "/app/fleet", locale });
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: o }, { data: reqs }] = await Promise.all([
    supabase.from("organizations").select("*").eq("id", org!.org_id).single(),
    supabase.from("verification_requests").select("*").eq("org_id", org!.org_id).order("created_at", { ascending: false }),
  ]);
  const last = reqs?.[0];
  const status = o!.status;
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={t("fleet.companyTitle")} subtitle={o!.name} />
      <Card><CardBody>
        <EditOrgForm orgId={o!.id} cities={await getCities(locale)} readOnly={!canManage(org!.role)} initial={{
          name: o!.name, city_id: String(o!.city_id ?? ""), company_code: o!.company_code ?? "", vat_code: o!.vat_code ?? "", phone: o!.phone ?? "",
          email: o!.email ?? "", website: o!.website ?? "", address: o!.address ?? "", description: o!.description,
        }} />
      </CardBody></Card>
      <Card>
        <CardHeader><CardTitle>{t("fleet.verification")}</CardTitle><Badge tone={status === "verified" ? "ok" : status === "pending" ? "warn" : status === "rejected" ? "bad" : "neutral"}>{t(`fleet.verificationStatus.${status}`)}</Badge></CardHeader>
        <CardBody className="space-y-4">
          {last ? <p className="text-sm text-muted">{fmtDate(last.created_at, locale)} · {t(`fleet.verificationStatus.${last.status === "approved" ? "verified" : last.status}` as "fleet.verificationStatus.pending")}{last.decision_note ? ` — ${last.decision_note}` : ""}</p> : null}
          {status === "verified" ? <Notice tone="ok">{t("fleets.verifiedHint", { date: fmtDate(o!.verified_at, locale) })}</Notice>
            : status === "pending" ? <Notice tone="warn">{t("fleet.verifySent")}</Notice>
            : org!.role === "owner" ? <><p className="text-sm text-muted">{t("fleet.verifyText")}</p><VerificationForm orgId={o!.id} /></> : <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice>}
        </CardBody>
      </Card>
    </div>
  );
}
