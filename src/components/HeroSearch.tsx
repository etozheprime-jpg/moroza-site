"use client";

import Link from "next/link";
import { useState } from "react";
import type { City, DealMode, Segment } from "@/lib/data/types";
import type { Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries";

export function HeroSearch({ base, lang, t, cities }: { base: string; lang: Lang; t: Dict; cities: City[] }) {
  const [segment, setSegment] = useState<Segment>("taxi");
  const [mode, setMode] = useState<DealMode>("rent");
  const [city, setCity] = useState("");
  const modes: DealMode[] = segment === "taxi" ? ["rent", "rent_to_own"] : ["rent", "rent_to_own", "sale"];
  const q = new URLSearchParams({ segment, mode, ...(city ? { city } : {}) });

  return (
    <div className="mx-auto w-full max-w-[640px] rounded-[16px] border border-white/15 bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] p-2 shadow-card backdrop-blur">
      <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-surface-2 p-1" role="tablist" aria-label={t.nav.catalog}>
        {(["taxi", "private"] as Segment[]).map((s) => (
          <button
            key={s} type="button" role="tab" aria-selected={segment === s}
            onClick={() => { setSegment(s); if (s === "taxi" && mode === "sale") setMode("rent"); }}
            className={`rounded-[10px] px-3 py-2.5 text-[15px] font-medium transition ${segment === s ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {t.segment[s]}
          </button>
        ))}
      </div>
      <div className="mt-2 grid gap-2 p-1 sm:grid-cols-[1fr_1fr_auto]">
        <label className="sr-only" htmlFor="hero-mode">{t.mode.all}</label>
        <select id="hero-mode" value={mode} onChange={(e) => setMode(e.target.value as DealMode)}
          className="h-12 rounded-[10px] border border-line bg-surface px-3 text-[15px] text-ink">
          {modes.map((m) => <option key={m} value={m}>{t.mode[m]}</option>)}
        </select>
        <label className="sr-only" htmlFor="hero-city">{t.catalog.city}</label>
        <select id="hero-city" value={city} onChange={(e) => setCity(e.target.value)}
          className="h-12 rounded-[10px] border border-line bg-surface px-3 text-[15px] text-ink">
          <option value="">{t.home.cityAll}</option>
          {cities.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
        </select>
        <Link href={`${base}/catalog/?${q.toString()}`} className="btn-primary inline-flex h-12 items-center justify-center rounded-[10px] px-6 text-[15px] font-semibold">
          {t.home.searchCta}
        </Link>
      </div>
    </div>
  );
}
