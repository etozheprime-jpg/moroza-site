"use client";
import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Select, Input, Checkbox } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Props = { cities: { slug: string; name: string }[]; makes: string[]; showOffer: boolean };

export function CatalogFilters({ cities, makes, showOffer }: Props) {
  const t = useTranslations();
  const sp = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  const set = (key: string, value: string) => {
    const q = new URLSearchParams(sp.toString());
    if (value) q.set(key, value); else q.delete(key);
    q.delete("page");
    start(() => router.replace(`${pathname}?${q.toString()}` as never, { scroll: false }));
  };
  const v = (k: string) => sp.get(k) ?? "";
  const active = ["offer", "city", "make", "fuel", "gearbox", "year", "max", "soon", "week"].filter((k) => sp.get(k)).length;

  const body = (
    <div className={cn("space-y-4", pending && "opacity-60")}>
      {showOffer ? (
        <label className="block space-y-1.5 text-sm font-medium">{t("catalog.offerType")}
          <Select value={v("offer")} onChange={(e) => set("offer", e.target.value)}>
            <option value="">{t("common.all")}</option>
            <option value="rent">{t("offer.rent")}</option>
            <option value="rent-to-own">{t("offer.rent_to_own")}</option>
            <option value="buy">{t("offer.sale")}</option>
          </Select>
        </label>
      ) : null}
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.city")}
        <Select value={v("city")} onChange={(e) => set("city", e.target.value)}>
          <option value="">{t("common.all")}</option>
          {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </Select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.make")}
        <Select value={v("make")} onChange={(e) => set("make", e.target.value)}>
          <option value="">{t("common.any")}</option>
          {makes.map((m) => <option key={m} value={m}>{m}</option>)}
        </Select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.fuel")}
        <Select value={v("fuel")} onChange={(e) => set("fuel", e.target.value)}>
          <option value="">{t("common.any")}</option>
          {(["hybrid", "petrol", "diesel", "electric", "plug_in_hybrid", "lpg"] as const).map((f) => <option key={f} value={f}>{t(`fuel.${f}`)}</option>)}
        </Select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.gearbox")}
        <Select value={v("gearbox")} onChange={(e) => set("gearbox", e.target.value)}>
          <option value="">{t("common.any")}</option>
          <option value="automatic">{t("gearbox.automatic")}</option>
          <option value="manual">{t("gearbox.manual")}</option>
        </Select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.yearFrom")}
        <Select value={v("year")} onChange={(e) => set("year", e.target.value)}>
          <option value="">{t("common.any")}</option>
          {Array.from({ length: 12 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">{t("catalog.priceMax")}
        <Input inputMode="numeric" defaultValue={v("max")} placeholder="900"
          onBlur={(e) => set("max", e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => { if (e.key === "Enter") set("max", (e.target as HTMLInputElement).value.replace(/\D/g, "")); }} />
      </label>
      <Checkbox label={t("catalog.availableNow")} checked={v("soon") === "1"} onChange={(e) => set("soon", e.target.checked ? "1" : "")} />
      {active > 0 ? (
        <Button variant="ghost" size="sm" className="w-full" onClick={() => start(() => router.replace(pathname as never, { scroll: false }))}>
          <X className="size-4" />{t("catalog.emptyReset")}
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block"><div className="sticky top-24">{body}</div></aside>
      <div className="lg:hidden">
        <Button variant="secondary" onClick={() => setOpen(true)} className="w-full sm:w-auto">
          <SlidersHorizontal className="size-4" />{t("common.filters")}{active ? ` (${active})` : ""}
        </Button>
        {open ? (
          <div className="fixed inset-0 z-50 flex flex-col bg-surface" role="dialog" aria-modal="true" aria-label={t("common.filters")}>
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="font-semibold">{t("common.filters")}</span>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1 hover:bg-surface-2" aria-label={t("common.close")}><X className="size-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{body}</div>
            <div className="border-t border-border p-4"><Button className="w-full" onClick={() => setOpen(false)}>{t("common.apply")}</Button></div>
          </div>
        ) : null}
      </div>
    </>
  );
}

export function SortSelect() {
  const t = useTranslations("catalog");
  const sp = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Select aria-label={t("sort")} className="w-auto min-w-48" value={sp.get("sort") ?? "recommended"}
      onChange={(e) => { const q = new URLSearchParams(sp.toString()); q.set("sort", e.target.value); q.delete("page"); router.replace(`${pathname}?${q}` as never, { scroll: false }); }}>
      <option value="recommended">{t("sortRecommended")}</option>
      <option value="newest">{t("sortNewest")}</option>
      <option value="price_asc">{t("sortPriceAsc")}</option>
      <option value="price_desc">{t("sortPriceDesc")}</option>
      <option value="year">{t("sortYear")}</option>
    </Select>
  );
}
