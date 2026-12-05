"use client";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Select, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

type City = { slug: string; name: string };

export function HeroSearch({ cities, makes }: { cities: City[]; makes: string[] }) {
  const t = useTranslations();
  const router = useRouter();
  const [offer, setOffer] = useState<"rent" | "rent-to-own" | "buy">("rent");
  const [city, setCity] = useState("");
  const [make, setMake] = useState("");
  const [budget, setBudget] = useState("");
  const tabs = [["rent", t("nav.rent")], ["rent-to-own", t("nav.rentToOwn")], ["buy", t("nav.buy")]] as const;
  return (
    <form
      className="rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-pop)] sm:p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const query: Record<string, string> = {};
        if (city) query.city = city;
        if (make) query.make = make;
        if (budget && offer === "rent") query.week = budget;
        router.push({ pathname: `/${offer}` as "/rent", query });
      }}
    >
      <div role="tablist" aria-label={t("home.searchTitle")} className="mb-3 inline-flex rounded-xl bg-surface-2 p-1 text-sm">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={offer === k} onClick={() => setOffer(k)}
            className={cn("rounded-lg px-3 py-1.5 font-medium transition-colors", offer === k ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink")}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <Select aria-label={t("home.searchCity")} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">{t("home.searchCity")}: {t("common.all")}</option>
          {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </Select>
        <Select aria-label={t("home.searchMake")} value={make} onChange={(e) => setMake(e.target.value)}>
          <option value="">{t("home.searchMake")}: {t("common.any")}</option>
          {makes.map((m) => <option key={m} value={m}>{m}</option>)}
        </Select>
        <Input aria-label={t("home.searchBudget")} inputMode="numeric" placeholder={`${t("home.searchBudget")}, €`} value={budget}
          disabled={offer !== "rent"} onChange={(e) => setBudget(e.target.value.replace(/\D/g, "").slice(0, 5))} />
        <Button type="submit" className="h-10"><Search className="size-4" />{t("home.searchButton")}</Button>
      </div>
    </form>
  );
}
