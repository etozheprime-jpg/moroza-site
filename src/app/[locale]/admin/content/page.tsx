import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { adminGuard } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { Notice, PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { FaqEditor } from "@/components/app/admin-client";

export default async function AdminContent({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const { denied } = await adminGuard("content");
  if (denied) return <Notice tone="bad">{denied}</Notice>;
  const t = await getTranslations();
  const lang = ["en", "lt", "ru"].includes((await searchParams).lang ?? "") ? (await searchParams).lang! : locale;
  const supabase = await createClient();
  const { data } = await supabase.from("faq_items").select("*").eq("locale", lang).order("sort");
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.content")} />
      <div className="flex gap-2">{["en", "lt", "ru"].map((l) => <Link key={l} href={{ pathname: "/admin/content", query: { lang: l } }} className={`rounded-full px-3 py-1 text-sm ${l === lang ? "bg-ink text-bg" : "bg-surface-2 text-muted"}`}>{l.toUpperCase()}</Link>)}</div>
      <Card><CardHeader><CardTitle>{t("admin.faq")} · {lang.toUpperCase()}</CardTitle></CardHeader>
        <CardBody className="space-y-3">
          {(data ?? []).map((f) => <FaqEditor key={f.id} item={f} locale={lang} />)}
          <FaqEditor locale={lang} />
        </CardBody>
      </Card>
    </div>
  );
}
