import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/domain/money";
import { listingSlug } from "@/lib/domain/slug";
import { Notice, PageHeader, EmptyState } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { ModerateButtons } from "@/components/app/admin-client";
import { fmtDate } from "@/components/app/shared";

export default async function AdminListings({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("listings");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const status = ["pending", "approved", "rejected", "draft", "archived"].includes((await searchParams).status ?? "") ? (await searchParams).status! : "pending";
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select("id, title, status, offer_type, deposit_cents, monthly_cost_cents, total_cost_cents, sale_price_cents, extra_fees, deposit_return_terms, updated_at, is_demo, org:organizations(name, status), vehicle:vehicles(mileage_km, year)")
    .eq("status", status as "pending").order("updated_at", { ascending: true }).limit(100);
  return (
    <div>
      <PageHeader title={t("admin.listings")} />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["pending", "approved", "rejected", "draft", "archived"] as const).map((s) => (
          <Link key={s} href={{ pathname: "/admin/listings", query: { status: s } }} className={`rounded-full px-3 py-1 text-sm ${s === status ? "bg-ink text-bg" : "bg-surface-2 text-muted"}`}>{t(`listings.status.${s}`)}</Link>
        ))}
      </div>
      {!data?.length ? <EmptyState title={t("common.noResults")} /> : (
        <ul className="space-y-3">
          {data.map((l) => {
            const org = l.org as unknown as { name: string; status: string } | null;
            const extras = (l.extra_fees ?? []) as unknown[];
            return (
              <li key={l.id} className="grid gap-3 rounded-2xl border border-border bg-surface p-4 lg:grid-cols-[1fr_auto]">
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={{ pathname: "/cars/[slug]", params: { slug: listingSlug(l) } }} className="font-semibold hover:text-brand" target="_blank">{l.title}</Link>
                    <Badge>{t(`offer.${l.offer_type}`)}</Badge>{l.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}
                  </div>
                  <div className="text-muted">{org?.name ?? t("catalog.privateSeller")} {org ? `· ${t(`fleet.verificationStatus.${org.status}` as "fleet.verificationStatus.verified")}` : ""} · {fmtDate(l.updated_at, locale)}</div>
                  <div className="tabular">{l.offer_type === "sale" ? formatMoney(l.sale_price_cents, locale) : `${t("car.monthlyEquivalent")}: ${formatMoney(l.monthly_cost_cents, locale)} · ${t("car.deposit")}: ${formatMoney(l.deposit_cents, locale)} · ${t("car.extras")}: ${extras.length}`}</div>
                  {l.offer_type !== "sale" && l.deposit_cents > 0 && !l.deposit_return_terms ? <Badge tone="warn">{t("car.depositReturn")}: {t("common.notSpecified")}</Badge> : null}
                </div>
                {status === "pending" ? <ModerateButtons id={l.id} /> : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
