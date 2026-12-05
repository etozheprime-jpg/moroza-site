import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCities, getListingForEdit } from "@/lib/data/manage";
import { listingSlug } from "@/lib/domain/slug";
import { PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ListingEditor } from "@/components/app/listing-editor";

export default async function EditListing({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const data = await getListingForEdit(id);
  if (!data) notFound();
  const t = await getTranslations();
  return (
    <div>
      <PageHeader title={t("listings.edit")} subtitle={<span className="flex items-center gap-2">{data.title} <Badge>{t(`listings.status.${data.status}`)}</Badge></span> as never}
        actions={<Button asChild variant="secondary"><Link href={{ pathname: "/cars/[slug]", params: { slug: listingSlug({ id: data.id, title: data.title }) } }}><ExternalLink className="size-4" />{t("listings.view")}</Link></Button>} />
      <ListingEditor initial={data.initial} cities={await getCities(locale)} photos={data.photos} />
    </div>
  );
}
