import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getActiveOrg } from "@/lib/data/org";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/misc";
import { TeamManager } from "@/components/app/org-forms";

export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const org = await getActiveOrg(s);
  if (!org) redirect({ href: "/app/fleet", locale });
  const t = await getTranslations("fleet");
  const supabase = await createClient();
  const { data } = await supabase.from("organization_members").select("user_id, role, profile:profiles(full_name)").eq("org_id", org!.org_id).order("created_at");
  const members = (data ?? []).map((m) => ({ user_id: m.user_id, role: m.role, name: (m.profile as unknown as { full_name: string } | null)?.full_name ?? "—" }));
  return (
    <div className="max-w-3xl">
      <PageHeader title={t("teamTitle")} subtitle={org!.org.name} />
      <TeamManager orgId={org!.org_id} members={members} isOwner={org!.role === "owner"} me={s.userId} />
    </div>
  );
}
