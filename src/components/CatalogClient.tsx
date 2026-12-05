"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { filterCatalog } from "@/lib/data/repository";
import type { CatalogFilter, City, DealMode, Fuel, ListingView, RideApp, Segment } from "@/lib/data/types";
import type { Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries";
import { ListingCard } from "./ListingCard";

const fuels: Fuel[] = ["hybrid", "lpg", "ev", "petrol"];
const apps: RideApp[] = ["bolt", "uber", "forus"];
const appName: Record<RideApp, string> = { bolt: "Bolt", uber: "Uber", forus: "Forus" };

export function CatalogClient({ items, cities, lang, t, base }: { items: ListingView[]; cities: City[]; lang: Lang; t: Dict; base: string }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const f: CatalogFilter = {
    segment: (sp.get("segment") as Segment) === "private" ? "private" : "taxi",
    mode: (sp.get("mode") as DealMode) || undefined,
    cityId: sp.get("city") || undefined,
    fuel: (sp.get("fuel") as Fuel) || undefined,
    rideApp: (sp.get("app") as RideApp) || undefined,
    maxPrice: sp.get("max") ? Number(sp.get("max")) : undefined,
    sort: (sp.get("sort") as CatalogFilter["sort"]) || "new",
  };
  const segment = f.segment!;
  const modes: DealMode[] = segment === "taxi" ? ["rent", "rent_to_own"] : ["rent", "rent_to_own", "sale"];
  const result = useMemo(() => filterCatalog(items, f), [items, sp]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const priceSteps = segment === "taxi" ? [150, 200, 250, 300] : [400, 600, 800, 1000];
  const selectCls = "h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[14px] text-ink";

  return (
    <div>
      {/* segment + mode */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="inline-grid grid-cols-2 gap-1 rounded-[12px] bg-surface-2 p-1" role="tablist">
          {(["taxi", "private"] as Segment[]).map((s) => (
            <button key={s} type="button" role="tab" aria-selected={segment === s}
              onClick={() => set({ segment: s, mode: s === "taxi" && f.mode === "sale" ? undefined : f.mode, app: undefined, max: undefined })}
              className={`rounded-[10px] px-4 py-2 text-[15px] font-medium ${segment === s ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {t.segment[s]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t.mode.all}>
          {[undefined, ...modes].map((m) => (
            <button key={m ?? "all"} type="button" role="radio" aria-checked={f.mode === m}
              onClick={() => set({ mode: m })}
              className={`rounded-full border px-3.5 py-1.5 text-[14px] ${f.mode === m ? "border-brand bg-ice text-ink" : "border-line text-text hover:border-line-strong"}`}>
              {m ? t.mode[m] : t.mode.all}
            </button>
          ))}
        </div>
      </div>

      {/* filters */}
      <div className="mt-5 grid grid-cols-2 gap-3 rounded-[12px] border border-line bg-surface p-4 md:grid-cols-5">
        <label className="text-[13px] text-muted">{t.catalog.city}
          <select className={`${selectCls} mt-1`} value={f.cityId ?? ""} onChange={(e) => set({ city: e.target.value || undefined })}>
            <option value="">{t.home.cityAll}</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
          </select>
        </label>
        <label className="text-[13px] text-muted">{t.catalog.fuel}
          <select className={`${selectCls} mt-1`} value={f.fuel ?? ""} onChange={(e) => set({ fuel: e.target.value || undefined })}>
            <option value="">{t.catalog.anyFuel}</option>
            {fuels.map((x) => <option key={x} value={x}>{t.fuel[x]}</option>)}
          </select>
        </label>
        {segment === "taxi" ? (
          <label className="text-[13px] text-muted">{t.catalog.rideApp}
            <select className={`${selectCls} mt-1`} value={f.rideApp ?? ""} onChange={(e) => set({ app: e.target.value || undefined })}>
              <option value="">{t.catalog.anyApp}</option>
              {apps.map((x) => <option key={x} value={x}>{appName[x]}</option>)}
            </select>
          </label>
        ) : <span className="hidden md:block" />}
        <label className="text-[13px] text-muted">{t.catalog.maxPrice} {f.mode !== "sale" && (segment === "taxi" ? t.perPeriod.week : t.perPeriod.month)}
          <select className={`${selectCls} mt-1`} value={f.maxPrice ?? ""} disabled={f.mode === "sale"} onChange={(e) => set({ max: e.target.value || undefined })}>
            <option value="">—</option>
            {priceSteps.map((p) => <option key={p} value={p}>≤ {p} €</option>)}
          </select>
        </label>
        <label className="text-[13px] text-muted">{t.catalog.sort}
          <select className={`${selectCls} mt-1`} value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
            <option value="new">{t.catalog.sortNew}</option>
            <option value="price_asc">{t.catalog.sortPriceAsc}</option>
            <option value="price_desc">{t.catalog.sortPriceDesc}</option>
            <option value="trust">{t.catalog.sortTrust}</option>
          </select>
        </label>
      </div>

      <div className="mt-6 flex items-center justify-between text-[14px] text-muted">
        <p aria-live="polite"><span className="num font-semibold text-ink">{result.length}</span> {result.length === 1 ? t.catalog.resultsOne : t.catalog.resultsMany}</p>
        <button type="button" className="hover:text-brand" onClick={() => router.replace(`${pathname}?segment=${segment}`, { scroll: false })}>{t.catalog.reset}</button>
      </div>

      {result.length === 0 ? (
        <p className="mt-6 rounded-[12px] border border-dashed border-line-strong p-10 text-center text-muted">{t.catalog.empty}</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((lv) => (
            <ListingCard key={lv.listing.id} lv={lv} segment={segment} mode={f.mode} lang={lang} t={t}
              href={`${base}/car/${lv.vehicle.slug}/?segment=${segment}${f.mode ? `&mode=${f.mode}` : ""}`} />
          ))}
        </div>
      )}
    </div>
  );
}
