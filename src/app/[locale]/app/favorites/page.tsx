import { getTranslations, setRequestLocale } from "next-intl/server";
import { Heart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { ListingCard } from "@/components/market/listing-card";

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations();
  const supabase = await createClient();
  const { data: favs } = await supabase.from("favorites").select("listing_id").eq("user_id", s.userId).order("created_at", { ascending: false });
  const ids = (favs ?? []).map((f) => f.listing_id);
  const { data: items } = ids.length ? await supabase.from("public_listings").select("*").in("id", ids) : { data: [] };
  return (
    <div>
      <PageHeader title={t("app.favorites")} />
      {!items?.length ? <EmptyState icon={<Heart className="size-6" />} title={t("app.noFavorites")} action={<Button asChild><Link href="/cars">{t("app.findCar")}</Link></Button>} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      )}
    </div>
  );
}
