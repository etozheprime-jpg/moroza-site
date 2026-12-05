"use client";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Flag, Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { requestDeal } from "@/app/actions/deals";
import { reportListing, toggleFavorite, trackView } from "@/app/actions/listings";
import { costOfTerms } from "@/lib/domain/cost";
import { formatMoney } from "@/lib/domain/money";
import type { Terms } from "@/lib/domain/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

export function Gallery({ photos, title, demo }: { photos: { url: string; credit: string | null }[]; title: string; demo: boolean }) {
  const t = useTranslations("common");
  const tc = useTranslations("car");
  const [i, setI] = useState(0);
  if (!photos.length) return <div className="aspect-[16/10] rounded-3xl bg-surface-2" />;
  const p = photos[i];
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-surface-2">
        <Image src={p.url} alt={`${title} — ${tc("photoOf", { n: i + 1, total: photos.length })}`} fill priority sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
        {photos.length > 1 ? (
          <>
            <button type="button" onClick={() => setI((i - 1 + photos.length) % photos.length)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-surface/90 shadow" aria-label="Previous"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => setI((i + 1) % photos.length)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-surface/90 shadow" aria-label="Next"><ChevronRight className="size-5" /></button>
          </>
        ) : null}
        {p.credit || demo ? (
          <span className="absolute bottom-2 left-3 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white">
            {demo ? `${t("illustrativePhoto")} · ` : ""}{p.credit ? t("photoCredit", { credit: p.credit }) : ""}
          </span>
        ) : null}
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {photos.map((ph, k) => (
            <button key={ph.url + k} type="button" onClick={() => setI(k)} className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2", k === i ? "border-brand" : "border-transparent opacity-70")}>
              <Image src={ph.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ViewTracker({ id }: { id: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const k = `v:${id}`;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch {}
    void trackView(id);
  }, [id]);
  return null;
}

export function FavoriteButton({ id, initial, loggedIn }: { id: string; initial: boolean; loggedIn: boolean }) {
  const t = useTranslations("catalog");
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <Button variant="secondary" size="sm" disabled={pending} aria-pressed={saved}
      onClick={() => {
        if (!loggedIn) { router.push("/login"); return; }
        start(async () => { const r = await toggleFavorite(id); if (r.ok) setSaved(!!r.data?.saved); });
      }}>
      <Heart className={cn("size-4", saved && "fill-bad text-bad")} />{saved ? t("removeFavorite") : t("addFavorite")}
    </Button>
  );
}

export function CostCalculator({ terms }: { terms: Terms }) {
  const t = useTranslations("car");
  const locale = useLocale();
  const minWeeks = terms.billing_period === "week" ? terms.term_periods ?? 1 : terms.billing_period === "month" ? Math.round((terms.term_periods ?? 1) * 4.345) : Math.ceil((terms.term_periods ?? 7) / 7);
  const [weeks, setWeeks] = useState(Math.max(minWeeks, 4));
  const c = useMemo(() => {
    const periods = terms.billing_period === "week" ? weeks : terms.billing_period === "month" ? Math.ceil(weeks / 4.345) : weeks * 7;
    return costOfTerms({ ...terms, term_periods: periods });
  }, [terms, weeks]);
  return (
    <div className="space-y-3">
      <label className="block text-sm">
        <span className="flex justify-between"><span className="text-muted">{t("calculatorWeeks")}</span><span className="font-semibold tabular">{weeks}</span></span>
        <input type="range" min={minWeeks} max={52} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="mt-2 w-full accent-[var(--brand)]" />
      </label>
      <div className="flex justify-between text-sm"><span className="text-muted">{t("calculatorTotal", { weeks })}</span><span className="font-semibold tabular">{formatMoney(c.totalCost, locale)}</span></div>
      <div className="flex justify-between text-sm"><span className="text-muted">{t("calculatorPerWeek")}</span><span className="tabular">{formatMoney(Math.round(c.totalCost / weeks), locale)}</span></div>
      <div className="text-xs text-subtle tabular">{t("calculatorDeposit")}: {formatMoney(c.deposit, locale)}</div>
    </div>
  );
}

export function ApplyButton({ listingId, title, offer, loggedIn, ownListing, existingDeal, minWeeks }: {
  listingId: string; title: string; offer: Terms["offer_type"]; loggedIn: boolean; ownListing: boolean; existingDeal: string | null; minWeeks: number;
}) {
  const t = useTranslations("car");
  const te = useTranslations("errors");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const label = offer === "rent" ? t("applyRent") : offer === "rent_to_own" ? t("applyRto") : t("applyBuy");
  if (existingDeal) {
    return <Button asChild size="lg" className="w-full"><Link href={{ pathname: "/app/deals/[number]", params: { number: existingDeal } }}>{t("openDeal")}</Link></Button>;
  }
  if (!loggedIn) {
    return <Button asChild size="lg" className="w-full"><Link href={{ pathname: "/login", query: { next: typeof window === "undefined" ? "" : window.location.pathname } }}>{t("applyLogin")}</Link></Button>;
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setError(null); } }} title={t("applyTitle", { title })} description={t("applyNote")}
      trigger={<Button size="lg" className="w-full" disabled={ownListing}>{label}</Button>}>
      {done ? (
        <div className="space-y-4">
          <Notice tone="ok">{t("applySent", { number: done })}</Notice>
          <Button className="w-full" onClick={() => router.push({ pathname: "/app/deals/[number]", params: { number: done } })}>{t("openDeal")}</Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          start(async () => {
            const r = await requestDeal({
              listingId, message: String(f.get("message") ?? ""), start: String(f.get("start") ?? ""),
              weeks: offer === "rent" && f.get("weeks") ? Number(f.get("weeks")) : undefined,
            });
            if (r.ok) setDone(r.data!.number); else setError(r.error);
          });
        }}>
          <Field label={t("applyMessage")}><Textarea name="message" maxLength={2000} placeholder={t("applyMessagePlaceholder")} /></Field>
          {offer !== "sale" ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("applyStart")}><Input type="date" name="start" min={new Date().toISOString().slice(0, 10)} /></Field>
              {offer === "rent" ? <Field label={t("applyTerm")}><Input type="number" name="weeks" min={minWeeks} max={520} defaultValue={minWeeks} /></Field> : null}
            </div>
          ) : null}
          {error ? <Notice tone="bad">{te(error as "generic")}</Notice> : null}
          <Button type="submit" className="w-full" disabled={pending}>{pending ? "…" : t("apply")}</Button>
        </form>
      )}
    </Dialog>
  );
}

export function ReportButton({ listingId, loggedIn }: { listingId: string; loggedIn: boolean }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!loggedIn) return null;
  return (
    <Dialog open={open} onOpenChange={setOpen} title={t("car.reportTitle")}
      trigger={<button className="inline-flex items-center gap-1.5 text-xs text-subtle hover:text-ink"><Flag className="size-3.5" />{t("car.report")}</button>}>
      {sent ? <Notice tone="ok">{t("car.reportSent")}</Notice> : (
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          start(async () => {
            const r = await reportListing(listingId, String(f.get("reason")), String(f.get("details") ?? ""));
            if (r.ok) setSent(true); else setError(r.error);
          });
        }}>
          <Select name="reason" required defaultValue="hidden_fees">
            {(["misleading_price", "hidden_fees", "fraud", "wrong_info", "behaviour", "other"] as const).map((r) => <option key={r} value={r}>{t(`reportReason.${r}`)}</option>)}
          </Select>
          <Textarea name="details" maxLength={2000} />
          {error ? <Notice tone="bad">{t(`errors.${error}` as "errors.generic")}</Notice> : null}
          <Button type="submit" disabled={pending} className="w-full">{t("common.send")}</Button>
        </form>
      )}
    </Dialog>
  );
}
