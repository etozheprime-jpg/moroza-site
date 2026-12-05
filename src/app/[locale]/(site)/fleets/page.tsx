import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getFleets } from "@/lib/data/listings";
import { pageMeta } from "@/lib/seo";
import { Container, PageHeader } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta(locale, "/fleets", t("fleetsTitle"), t("fleetsDescription"));
}

export default async function FleetsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const fleets = await getFleets();
  const cn = (c: unknown) => { const x = c as { name_en: string; name_lt: string; name_ru: string } | null; return x ? (locale === "lt" ? x.name_lt : locale === "ru" ? x.name_ru : x.name_en) : ""; };
  return (
    <Container className="py-10">
      <PageHeader title={t("fleets.title")} subtitle={t("fleets.subtitle")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fleets.map((f) => (
          <Link key={f.id} href={{ pathname: "/fleets/[slug]", params: { slug: f.slug } }} className="flex flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-ink text-lg font-bold text-bg">{f.name.slice(0, 1)}</div>
              <div className="min-w-0">
                <div className="truncate font-semibold">{f.name}</div>
                <div className="text-sm text-muted">{cn(f.city)} · {t(f.kind === "dealer" ? "fleets.dealer" : "fleets.fleet")}</div>
              </div>
            </div>
            <p className="mt-3 line-clamp-2 flex-1 text-sm text-muted">{f.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {f.status === "verified" ? <Badge tone="ok"><BadgeCheck className="size-3" />{t("common.verified")}</Badge>
                : f.status === "pending" ? <Badge tone="warn"><Clock className="size-3" />{t("common.pendingVerification")}</Badge>
                : <Badge>{t("common.notVerified")}</Badge>}
              <Badge>{t("fleets.cars", { count: f.listings })}</Badge>
              {f.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
