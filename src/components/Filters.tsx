"use client";
import { useRouter, usePathname } from "next/navigation";
import { useRef } from "react";
import type { Dict } from "@/lib/i18n";
import type { CarFilters } from "@/lib/data";

/** GET form: works without JavaScript; with JS it updates results on every change. */
export function Filters({ t, f, lockDeal }: { t: Dict; f: CarFilters; lockDeal?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const submit = () => {
    if (!form.current) return;
    const q = new URLSearchParams();
    new FormData(form.current).forEach((v, k) => { if (v) q.set(k, String(v)); });
    if (q.get("sort") === "top") q.delete("sort");
    router.replace(`${path}${q.size ? `?${q}` : ""}`, { scroll: false });
  };
  const years = [2024, 2022, 2020, 2018];
  return (
    <form ref={form} className="filters" method="get" onChange={submit} onSubmit={(e) => { e.preventDefault(); submit(); }}>
      {!lockDeal && (
        <fieldset>
          <legend>{t.common.deal}</legend>
          <div className="seg">
            {(["", "rent", "rto", "buy"] as const).map((d) => (
              <label key={d || "all"}>
                <input type="radio" name="deal" value={d} defaultChecked={(f.deal || "") === d} />
                <span>{d ? t.deal[d] : t.deal.all}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="field">
        <span>{t.common.fuel}</span>
        <select name="fuel" defaultValue={f.fuel || ""}>
          <option value="">{t.fuel.all}</option>
          {(["hybrid", "ev", "lpg", "diesel", "petrol"] as const).map((x) => <option key={x} value={x}>{t.fuel[x]}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{t.cars.maxPrice}</span>
        <select name="max" defaultValue={f.maxPrice ? String(f.maxPrice) : ""}>
          <option value="">{t.cars.any}</option>
          {[160, 180, 200, 225, 250].map((p) => <option key={p} value={p}>≤ {p} €</option>)}
        </select>
      </label>
      <label className="field">
        <span>{t.cars.minYear}</span>
        <select name="year" defaultValue={f.minYear ? String(f.minYear) : ""}>
          <option value="">{t.cars.any}</option>
          {years.map((y) => <option key={y} value={y}>{y}+</option>)}
        </select>
      </label>
      <label className="field">
        <span>{t.cars.sort}</span>
        <select name="sort" defaultValue={f.sort || "top"}>
          <option value="top">{t.cars.sortTop}</option>
          <option value="cheap">{t.cars.sortCheap}</option>
          <option value="new">{t.cars.sortNew}</option>
        </select>
      </label>
      <noscript><button className="btn btn-primary" type="submit">{t.cars.apply}</button></noscript>
    </form>
  );
}
