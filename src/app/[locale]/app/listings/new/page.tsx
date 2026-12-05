import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { canManage, getActiveOrg } from "@/lib/data/org";
import { getCities } from "@/lib/data/manage";
import { PageHeader, Notice } from "@/components/ui/misc";
import { ListingEditor } from "@/components/app/listing-editor";

export default async function NewListing({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const org = await getActiveOrg(s);
  if (org && !canManage(org.role)) return <Notice tone="neutral">{t("fleet.staffReadOnly")}</Notice>;
  const cities = await getCities(locale);
  return (
    <div>
      <PageHeader title={t("listings.new")} subtitle={org?.org.name} />
      <ListingEditor cities={cities} photos={[]} initial={{
        orgId: org?.org_id, make: "", model: "", year: new Date().getFullYear() - 4, mileage_km: 0, fuel: "hybrid", gearbox: "automatic",
        city_id: s.profile.city_id ?? cities[0]?.id ?? 1, offer_type: org ? "rent" : "sale", title: "", description: "",
        includes: { commercial_insurance: false, maintenance: true, tyres: false, roadside: false }, extra_fees: [],
        deposit_return_terms: "", return_terms: "", min_term_days: "28", installment_period: "week",
      }} />
    </div>
  );
}
