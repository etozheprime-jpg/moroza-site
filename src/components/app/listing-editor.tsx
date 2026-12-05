"use client";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { deletePhoto, saveListing, uploadPhotos, type ListingFormInput } from "@/app/actions/listings";
import { costOfTerms } from "@/lib/domain/cost";
import { formatMoney, parseMoneyInput } from "@/lib/domain/money";
import type { Terms } from "@/lib/domain/types";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

export type EditorInitial = Omit<ListingFormInput, "submit"> & { status?: string; rejected_reason?: string | null };

export function ListingEditor({ initial, cities, photos }: { initial: EditorInitial; cities: { id: number; name: string }[]; photos: { id: string; url: string }[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [pending, start] = useTransition();
  const [err, setErr] = useState<{ error: string; fields?: Record<string, string> } | null>(null);
  const set = <K extends keyof EditorInitial>(k: K, v: EditorInitial[K]) => setF((p) => ({ ...p, [k]: v }));
  const fe = (k: string) => (err?.fields?.[k] ? t("errors.validation") : undefined);
  const inv = (k: string) => (err?.fields?.[k] ? true : undefined);

  const preview = useMemo<Terms | null>(() => {
    const c = (s?: string | null) => (s ? parseMoneyInput(s) ?? 0 : 0);
    const extras = (f.extra_fees ?? []).map((e) => ({ label: e.label || "—", cents: c(e.amount), period: e.period }));
    if (f.offer_type === "sale") return { offer_type: "sale", currency: "EUR", sale_price_cents: c(f.sale_price) };
    if (f.offer_type === "rent_to_own") return { offer_type: "rent_to_own", currency: "EUR", deposit_cents: c(f.deposit), down_payment_cents: c(f.down_payment), installment_cents: c(f.installment), installment_period: (f.installment_period || "week") as "week", term_count: Number(f.term_count) || 1, buyout_price_cents: c(f.buyout_price), extra_fees: extras };
    const period = f.price_week ? "week" : f.price_month ? "month" : "day";
    const price = c(period === "week" ? f.price_week : period === "month" ? f.price_month : f.price_day);
    const days = Number(f.min_term_days) || 28;
    return { offer_type: "rent", currency: "EUR", billing_period: period, price_cents: price, term_periods: period === "week" ? Math.ceil(days / 7) : period === "month" ? Math.ceil(days / 30) : days, deposit_cents: c(f.deposit), extra_fees: extras };
  }, [f]);
  const cost = preview ? costOfTerms(preview) : null;
  const m = (c: number) => formatMoney(c, locale);

  const submit = (publish: boolean) => start(async () => {
    setErr(null);
    const r = await saveListing({ ...f, submit: publish });
    if (r.ok) { router.replace({ pathname: "/app/listings/[id]", params: { id: r.data!.id } }); router.refresh(); }
    else { setErr({ error: r.error, fields: r.fields }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); submit(true); }}>
        {initial.status === "rejected" && initial.rejected_reason ? <Notice tone="bad">{t("listings.rejectedReason", { reason: initial.rejected_reason })}</Notice> : null}
        {err ? <Notice tone="bad">{t(`errors.${err.error}` as "errors.generic")}</Notice> : null}
        <Card>
          <CardHeader><CardTitle>{t("listings.form.vehicle")}</CardTitle></CardHeader>
          <CardBody className="grid gap-4 sm:grid-cols-3">
            <Field label={t("listings.form.make")} error={fe("make")}><Input value={f.make} onChange={(e) => set("make", e.target.value)} required aria-invalid={inv("make")} /></Field>
            <Field label={t("listings.form.model")} error={fe("model")}><Input value={f.model} onChange={(e) => set("model", e.target.value)} required /></Field>
            <Field label={t("listings.form.year")} error={fe("year")}><Input type="number" min={1990} max={new Date().getFullYear() + 1} value={f.year as number} onChange={(e) => set("year", Number(e.target.value))} required /></Field>
            <Field label={t("listings.form.mileage")} error={fe("mileage_km")}><Input type="number" min={0} value={f.mileage_km as number} onChange={(e) => set("mileage_km", Number(e.target.value))} required /></Field>
            <Field label={t("listings.form.fuel")}><Select value={f.fuel} onChange={(e) => set("fuel", e.target.value as never)}>{(["hybrid", "petrol", "diesel", "electric", "plug_in_hybrid", "lpg"] as const).map((x) => <option key={x} value={x}>{t(`fuel.${x}`)}</option>)}</Select></Field>
            <Field label={t("listings.form.gearbox")}><Select value={f.gearbox} onChange={(e) => set("gearbox", e.target.value as never)}><option value="automatic">{t("gearbox.automatic")}</option><option value="manual">{t("gearbox.manual")}</option></Select></Field>
            <Field label={t("listings.form.seats")}><Input type="number" min={1} max={9} value={f.seats ?? ""} onChange={(e) => set("seats", e.target.value)} /></Field>
            <Field label={t("listings.form.color")}><Input value={f.color ?? ""} onChange={(e) => set("color", e.target.value)} /></Field>
            <Field label={t("listings.form.city")}><Select value={String(f.city_id)} onChange={(e) => set("city_id", Number(e.target.value))}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label={t("listings.form.plate")} hint={t("listings.form.plateHint")}><Input value={f.plate ?? ""} onChange={(e) => set("plate", e.target.value.toUpperCase())} maxLength={12} /></Field>
            <Field label={t("listings.form.vin")} hint={t("listings.form.plateHint")} error={fe("vin")} className="sm:col-span-2"><Input value={f.vin ?? ""} onChange={(e) => set("vin", e.target.value.toUpperCase())} maxLength={17} /></Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("listings.form.offer")}</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <div role="radiogroup" className="inline-flex rounded-xl bg-surface-2 p-1">
              {(["rent", "rent_to_own", "sale"] as const).map((o) => (
                <button key={o} type="button" role="radio" aria-checked={f.offer_type === o} onClick={() => set("offer_type", o)} className={cn("rounded-lg px-3 py-1.5 text-sm font-medium", f.offer_type === o ? "bg-surface shadow-sm" : "text-muted")}>{t(`offer.${o}`)}</button>
              ))}
            </div>
            <Field label={t("listings.form.title")} error={fe("title")}><Input value={f.title} onChange={(e) => set("title", e.target.value)} required minLength={3} maxLength={140} placeholder={`${f.make} ${f.model}, ${f.year}`} /></Field>
            <Field label={t("listings.form.description")} hint={t("listings.form.descriptionHint")}><Textarea rows={4} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} maxLength={4000} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              {f.offer_type === "rent" ? <>
                <Field label={t("listings.form.priceWeek")} error={fe("price_week")} hint={t("listings.form.priceHint")}><Input inputMode="decimal" value={f.price_week ?? ""} onChange={(e) => set("price_week", e.target.value)} /></Field>
                <Field label={t("listings.form.priceMonth")}><Input inputMode="decimal" value={f.price_month ?? ""} onChange={(e) => set("price_month", e.target.value)} /></Field>
                <Field label={t("listings.form.priceDay")}><Input inputMode="decimal" value={f.price_day ?? ""} onChange={(e) => set("price_day", e.target.value)} /></Field>
                <Field label={t("listings.form.minTermDays")}><Input type="number" min={1} value={f.min_term_days ?? ""} onChange={(e) => set("min_term_days", e.target.value)} /></Field>
              </> : null}
              {f.offer_type === "rent_to_own" ? <>
                <Field label={t("listings.form.downPayment")}><Input inputMode="decimal" value={f.down_payment ?? ""} onChange={(e) => set("down_payment", e.target.value)} /></Field>
                <Field label={t("listings.form.installment")} error={fe("installment")}><Input inputMode="decimal" value={f.installment ?? ""} onChange={(e) => set("installment", e.target.value)} /></Field>
                <Field label={t("listings.form.installmentPeriod")} error={fe("installment_period")}><Select value={f.installment_period ?? "week"} onChange={(e) => set("installment_period", e.target.value as "week")}><option value="week">{t("period.week")}</option><option value="month">{t("period.month")}</option></Select></Field>
                <Field label={t("listings.form.termCount")} error={fe("term_count")}><Input type="number" min={1} max={520} value={f.term_count ?? ""} onChange={(e) => set("term_count", e.target.value)} /></Field>
                <Field label={t("listings.form.buyoutPrice")}><Input inputMode="decimal" value={f.buyout_price ?? ""} onChange={(e) => set("buyout_price", e.target.value)} /></Field>
                <Field label={t("listings.form.residual")}><Input inputMode="decimal" value={f.residual ?? ""} onChange={(e) => set("residual", e.target.value)} /></Field>
              </> : null}
              {f.offer_type === "sale" ? <Field label={t("listings.form.salePrice")} error={fe("sale_price")}><Input inputMode="decimal" value={f.sale_price ?? ""} onChange={(e) => set("sale_price", e.target.value)} /></Field> : null}
              {f.offer_type !== "sale" ? <>
                <Field label={t("listings.form.deposit")}><Input inputMode="decimal" value={f.deposit ?? ""} onChange={(e) => set("deposit", e.target.value)} /></Field>
                <Field label={t("listings.form.mileageLimit")}><Input inputMode="numeric" value={f.mileage_limit_km_week ?? ""} onChange={(e) => set("mileage_limit_km_week", e.target.value)} /></Field>
                <Field label={t("listings.form.excessKm")}><Input inputMode="decimal" value={f.excess_km ?? ""} onChange={(e) => set("excess_km", e.target.value)} /></Field>
              </> : null}
              <Field label={t("listings.form.availableFrom")}><Input type="date" value={f.available_from ?? ""} onChange={(e) => set("available_from", e.target.value)} /></Field>
            </div>
          </CardBody>
        </Card>

        {f.offer_type !== "sale" ? (
          <Card>
            <CardHeader><CardTitle>{t("listings.form.extras")}</CardTitle></CardHeader>
            <CardBody className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {(["commercial_insurance", "maintenance", "tyres", "roadside"] as const).map((k) => (
                  <Checkbox key={k} checked={f.includes[k]} onChange={(e) => set("includes", { ...f.includes, [k]: e.target.checked })} label={t(`includes.${k}`)} />
                ))}
              </div>
              {(f.extra_fees ?? []).map((x, i) => (
                <div key={i} className="grid grid-cols-[1fr_110px_120px_auto] gap-2">
                  <Input value={x.label} placeholder={t("listings.form.extraLabel")} onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
                  <Input value={x.amount} inputMode="decimal" placeholder="€" aria-invalid={inv(`extra_fees.${i}.amount`)} onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, amount: e.target.value } : y)))} />
                  <Select value={x.period} onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, period: e.target.value as "once" } : y)))}>
                    {(["once", "week", "month"] as const).map((p) => <option key={p} value={p}>{t(`period.${p}`)}</option>)}
                  </Select>
                  <Button type="button" variant="ghost" size="sm" aria-label={t("common.delete")} onClick={() => set("extra_fees", f.extra_fees.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="ghost" size="sm" onClick={() => set("extra_fees", [...(f.extra_fees ?? []), { label: "", amount: "", period: "once" }])}>+ {t("listings.form.addExtra")}</Button>
              <Field label={t("listings.form.depositReturn")} error={fe("deposit_return_terms")}><Textarea value={f.deposit_return_terms ?? ""} onChange={(e) => set("deposit_return_terms", e.target.value)} /></Field>
              <Field label={t("listings.form.returnTerms")}><Textarea value={f.return_terms ?? ""} onChange={(e) => set("return_terms", e.target.value)} /></Field>
            </CardBody>
          </Card>
        ) : null}

        <div className="sticky bottom-20 z-10 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface/95 p-3 backdrop-blur lg:bottom-4">
          <Button type="submit" disabled={pending}>{t("listings.submitForReview")}</Button>
          <Button type="button" variant="secondary" disabled={pending} onClick={() => submit(false)}>{t("listings.saveDraft")}</Button>
        </div>
      </form>

      <aside className="space-y-4">
        <Card className="xl:sticky xl:top-20">
          <CardHeader><CardTitle>{t("listings.form.preview")}</CardTitle></CardHeader>
          <CardBody className="space-y-2 text-sm">
            {cost ? <>
              {f.offer_type !== "sale" ? <div className="flex justify-between"><span className="text-muted">{t("car.upfront")}</span><span className="tabular">{m(cost.upfront)}</span></div> : null}
              {cost.monthlyEquivalent != null ? <div className="flex justify-between"><span className="text-muted">{t("car.monthlyEquivalent")}</span><span className="tabular">{m(cost.monthlyEquivalent)}</span></div> : null}
              <div className="flex justify-between border-t border-border pt-2 font-semibold"><span>{f.offer_type === "rent" ? t("car.totalForMinTerm") : t("car.totalCost")}</span><span className="tabular">{m(cost.totalCost)}</span></div>
            </> : null}
            <p className="pt-1 text-xs text-subtle">{t("listings.form.previewHint")}</p>
          </CardBody>
        </Card>
        {initial.listingId ? <PhotoManager listingId={initial.listingId} photos={photos} /> : null}
      </aside>
    </div>
  );
}

function PhotoManager({ listingId, photos }: { listingId: string; photos: { id: string; url: string }[] }) {
  const t = useTranslations();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card>
      <CardHeader><CardTitle>{t("listings.form.photos")}</CardTitle></CardHeader>
      <CardBody className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2">
              <Image src={p.url} alt="" fill sizes="120px" className="object-cover" />
              <button type="button" onClick={() => start(async () => { await deletePhoto(p.id); router.refresh(); })} className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-surface/90 opacity-0 transition-opacity group-hover:opacity-100" aria-label={t("common.delete")}><Trash2 className="size-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => input.current?.click()} disabled={pending} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-border text-subtle hover:border-brand hover:text-brand"><ImagePlus className="size-6" /><span className="sr-only">{t("listings.form.addPhotos")}</span></button>
        </div>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => {
          const fd = new FormData(); fd.set("listingId", listingId);
          for (const file of Array.from(e.target.files ?? [])) fd.append("files", file);
          start(async () => { const r = await uploadPhotos(fd); if (!r.ok) setError(r.error); router.refresh(); });
        }} />
        <p className="text-xs text-subtle">{t("listings.form.photosHint")}</p>
        {error ? <Notice tone="bad">{t(`errors.${error}` as "errors.generic")}</Notice> : null}
      </CardBody>
    </Card>
  );
}
