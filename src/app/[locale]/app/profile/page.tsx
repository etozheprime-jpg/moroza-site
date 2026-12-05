import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { AddRoleButton, ProfileForm } from "@/components/app/profile-form";

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const supabase = await createClient();
  const [{ data: cities }, { data: prefs }] = await Promise.all([
    supabase.from("cities").select("id, name_en, name_lt, name_ru").order("id"),
    supabase.from("notification_preferences").select("email_enabled").eq("user_id", s.userId).maybeSingle(),
  ]);
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={t("app.profile")} />
      <Card><CardBody>
        <ProfileForm cities={(cities ?? []).map((c) => ({ id: c.id, name: locale === "lt" ? c.name_lt : locale === "ru" ? c.name_ru : c.name_en }))}
          initial={{ full_name: s.profile.full_name, phone: s.profile.phone ?? "", city_id: s.profile.city_id ? String(s.profile.city_id) : "", locale: s.profile.locale, email_enabled: prefs?.email_enabled ?? true, email: s.email }} />
      </CardBody></Card>
      <Card>
        <CardHeader><CardTitle>{t("app.addRole")}</CardTitle></CardHeader>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {s.roles.map((r) => <Badge key={r} tone="brand">{t(`app.role${r === "driver" ? "Driver" : r === "fleet" ? "Fleet" : "Seller"}`)}</Badge>)}
            {s.memberships.map((m) => <Badge key={m.org_id}>{m.org.name} · {t(`fleet.memberRole.${m.role}`)}</Badge>)}
            {s.adminRole ? <Badge tone="ink">{t(`admin.role.${s.adminRole}`)}</Badge> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {!s.roles.includes("driver") ? <AddRoleButton role="driver" label={t("auth.roleDriver")} /> : null}
            {!s.roles.includes("seller") ? <AddRoleButton role="seller" label={t("app.becomeSeller")} /> : null}
            <Button asChild variant="secondary"><Link href="/app/fleet/new">{t("app.becomeFleet")}</Link></Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
