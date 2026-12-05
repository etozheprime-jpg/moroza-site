"use client";
import { CalendarCheck, Download, FileUp, Loader2, Paperclip, Pin, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import {
  activateDeal, cancelDeal, confirmTerms, dealAction, declineTerms, documentUrl, payObligation, proposeTerms,
  recordReceipt, respondReceipt, sendMessage, uploadDocument, type TermsFormInput,
} from "@/app/actions/deals";
import { getBrowserClient } from "@/lib/supabase/client";
import { centsToInput, formatMoney } from "@/lib/domain/money";
import type { Terms } from "@/lib/domain/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

function useRun() {
  const router = useRouter();
  const te = useTranslations("errors");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (r.ok) { after?.(); router.refresh(); } else setError(r.error ?? "generic");
    });
  return { pending, run, error: error ? <Notice tone="bad">{te(error as "generic")}</Notice> : null };
}

type DealRef = { id: string; number: string };

export function ProviderActions({ deal, status, canManage, startDefault }: { deal: DealRef; status: string; canManage: boolean; startDefault: string }) {
  const t = useTranslations("deal");
  const { pending, run, error } = useRun();
  const [start, setStart] = useState(startDefault);
  if (!canManage) return null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {status === "requested" ? <Button disabled={pending} onClick={() => run(() => dealAction("deal_mark_received", deal.id, deal.number))}>{t("markReceived")}</Button> : null}
        {status === "confirmed" ? <Button variant="secondary" disabled={pending} onClick={() => run(() => dealAction("deal_set_documents_ready", deal.id, deal.number))}>{t("documentsReady")}</Button> : null}
        {status === "confirmed" || status === "documents_ready" ? (
          <Dialog title={t("activate")} description={t("activateHint")} trigger={<Button disabled={pending}><CalendarCheck className="size-4" />{t("activate")}</Button>}>
            <div className="space-y-4">
              <Field label={t("activateStart")}><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
              {error}
              <Button className="w-full" disabled={pending} onClick={() => run(() => activateDeal(deal.id, deal.number, start))}>{t("activate")}</Button>
            </div>
          </Dialog>
        ) : null}
        {status === "active" ? (
          <Dialog title={t("complete")} description={t("completeConfirm")} trigger={<Button variant="secondary" disabled={pending}>{t("complete")}</Button>}>
            <Button className="w-full" disabled={pending} onClick={() => run(() => dealAction("deal_complete", deal.id, deal.number))}>{t("complete")}</Button>
          </Dialog>
        ) : null}
        {["requested", "received", "terms_proposed", "confirmed", "documents_ready"].includes(status) ? <CancelButton deal={deal} label={t("reject")} /> : null}
      </div>
      {error}
    </div>
  );
}

export function CancelButton({ deal, label }: { deal: DealRef; label: string }) {
  const t = useTranslations("deal");
  const { pending, run, error } = useRun();
  const [reason, setReason] = useState("");
  return (
    <Dialog title={label} trigger={<Button variant="ghost" className="text-bad">{label}</Button>}>
      <div className="space-y-4">
        <Field label={t("cancelReason")}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} /></Field>
        {error}
        <Button variant="danger" className="w-full" disabled={pending} onClick={() => run(() => cancelDeal(deal.id, deal.number, reason))}>{label}</Button>
      </div>
    </Dialog>
  );
}

export function ConfirmVersion({ deal, version, canConfirm }: { deal: DealRef; version: number; canConfirm: boolean }) {
  const t = useTranslations("deal");
  const { pending, run, error } = useRun();
  const [agree, setAgree] = useState(false);
  const [reason, setReason] = useState("");
  if (!canConfirm) return null;
  return (
    <div className="space-y-3 rounded-xl border border-brand/30 bg-brand-soft/40 p-4">
      <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} label={t("confirmText", { version })} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={!agree || pending} onClick={() => run(() => confirmTerms(deal.id, deal.number, version))}>{pending ? <Loader2 className="size-4 animate-spin" /> : null}{t("confirm", { version })}</Button>
        <Dialog title={t("decline")} trigger={<Button variant="ghost">{t("decline")}</Button>}>
          <div className="space-y-4">
            <Field label={t("declineReason")}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
            <Button variant="danger" className="w-full" disabled={pending} onClick={() => run(() => declineTerms(deal.id, deal.number, version, reason))}>{t("decline")}</Button>
          </div>
        </Dialog>
      </div>
      {error}
    </div>
  );
}

export function ProposeTerms({ deal, base, active }: { deal: DealRef; base: Terms; active: boolean }) {
  const t = useTranslations();
  const { pending, run, error } = useRun();
  const [open, setOpen] = useState(false);
  const c = (v?: number) => (v == null ? "" : centsToInput(v));
  const [f, setF] = useState(() => ({
    price: c(base.price_cents), billing_period: base.billing_period ?? "week", term_periods: String(base.term_periods ?? ""),
    deposit: c(base.deposit_cents), down_payment: c(base.down_payment_cents), installment: c(base.installment_cents),
    installment_period: base.installment_period ?? "week", term_count: String(base.term_count ?? ""), buyout_price: c(base.buyout_price_cents),
    sale_price: c(base.sale_price_cents), mileage_limit_km_week: base.mileage_limit_km_week ? String(base.mileage_limit_km_week) : "",
    excess_km: c(base.excess_km_cents), start_date: base.start_date ?? "",
    extra_fees: (base.extra_fees ?? []).map((e) => ({ label: e.label, amount: centsToInput(e.cents), period: e.period })),
    includes: { commercial_insurance: !!base.includes?.commercial_insurance, maintenance: !!base.includes?.maintenance, tyres: !!base.includes?.tyres, roadside: !!base.includes?.roadside },
    deposit_return_terms: base.deposit_return_terms ?? "", return_terms: base.return_terms ?? "",
  }));
  const [reason, setReason] = useState("");
  const set = (k: string, v: unknown) => setF((p) => ({ ...p, [k]: v }));
  const o = base.offer_type;
  return (
    <Dialog wide open={open} onOpenChange={setOpen} title={t("deal.proposeTitle")} description={t("deal.proposeHint")} trigger={<Button variant="secondary">{t("deal.propose")}</Button>}>
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const input: TermsFormInput = {
          ...f,
          term_periods: o === "rent" ? f.term_periods : undefined, term_count: o === "rent_to_own" ? f.term_count : undefined,
          billing_period: o === "rent" ? f.billing_period as "week" : undefined, installment_period: o === "rent_to_own" ? f.installment_period as "week" : undefined,
          price: o === "rent" ? f.price : undefined, installment: o === "rent_to_own" ? f.installment : undefined,
          down_payment: o === "rent_to_own" ? f.down_payment : undefined, buyout_price: o === "rent_to_own" ? f.buyout_price : undefined,
          sale_price: o === "sale" ? f.sale_price : undefined,
        } as TermsFormInput;
        run(() => proposeTerms(deal.id, deal.number, input, reason), () => setOpen(false));
      }}>
        <div className="grid gap-3 sm:grid-cols-3">
          {o === "rent" ? <>
            <Field label={t("car.rentPrice") + ", €"}><Input inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value)} required /></Field>
            <Field label={t("listings.form.installmentPeriod")}><Select value={f.billing_period} onChange={(e) => set("billing_period", e.target.value)}>{(["week", "month", "day"] as const).map((p) => <option key={p} value={p}>{t(`period.${p}`)}</option>)}</Select></Field>
            <Field label={t("car.termCount")}><Input type="number" min={1} value={f.term_periods} onChange={(e) => set("term_periods", e.target.value)} required /></Field>
          </> : null}
          {o === "rent_to_own" ? <>
            <Field label={t("listings.form.downPayment")}><Input inputMode="decimal" value={f.down_payment} onChange={(e) => set("down_payment", e.target.value)} /></Field>
            <Field label={t("listings.form.installment")}><Input inputMode="decimal" value={f.installment} onChange={(e) => set("installment", e.target.value)} required /></Field>
            <Field label={t("listings.form.installmentPeriod")}><Select value={f.installment_period} onChange={(e) => set("installment_period", e.target.value)}>{(["week", "month"] as const).map((p) => <option key={p} value={p}>{t(`period.${p}`)}</option>)}</Select></Field>
            <Field label={t("listings.form.termCount")}><Input type="number" min={1} value={f.term_count} onChange={(e) => set("term_count", e.target.value)} required /></Field>
            <Field label={t("listings.form.buyoutPrice")}><Input inputMode="decimal" value={f.buyout_price} onChange={(e) => set("buyout_price", e.target.value)} /></Field>
          </> : null}
          {o === "sale" ? <Field label={t("listings.form.salePrice")}><Input inputMode="decimal" value={f.sale_price} onChange={(e) => set("sale_price", e.target.value)} required /></Field> : null}
          {o !== "sale" ? <>
            <Field label={t("listings.form.deposit")}><Input inputMode="decimal" value={f.deposit} onChange={(e) => set("deposit", e.target.value)} /></Field>
            <Field label={t("listings.form.mileageLimit")}><Input inputMode="numeric" value={f.mileage_limit_km_week} onChange={(e) => set("mileage_limit_km_week", e.target.value)} /></Field>
          </> : null}
          <Field label={t("deal.startDate")}><Input type="date" value={f.start_date} onChange={(e) => set("start_date", e.target.value)} /></Field>
        </div>
        {o !== "sale" ? (
          <div className="space-y-2">
            <div className="text-sm font-medium">{t("listings.form.extras")}</div>
            {f.extra_fees.map((x, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_110px_auto] gap-2">
                <Input value={x.label} placeholder={t("listings.form.extraLabel")} onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
                <Input value={x.amount} inputMode="decimal" onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, amount: e.target.value } : y)))} />
                <Select value={x.period} onChange={(e) => set("extra_fees", f.extra_fees.map((y, j) => (j === i ? { ...y, period: e.target.value as "once" } : y)))}>
                  {(["once", "week", "month"] as const).map((p) => <option key={p} value={p}>{t(`period.${p}`)}</option>)}
                </Select>
                <Button type="button" variant="ghost" size="sm" onClick={() => set("extra_fees", f.extra_fees.filter((_, j) => j !== i))}>×</Button>
              </div>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={() => set("extra_fees", [...f.extra_fees, { label: "", amount: "", period: "once" }])}>+ {t("listings.form.addExtra")}</Button>
            <div className="grid gap-2 sm:grid-cols-2">
              {(["commercial_insurance", "maintenance", "tyres", "roadside"] as const).map((k) => (
                <Checkbox key={k} checked={f.includes[k]} onChange={(e) => set("includes", { ...f.includes, [k]: e.target.checked })} label={t(`includes.${k}`)} />
              ))}
            </div>
          </div>
        ) : null}
        <Field label={t("deal.proposeReason")} hint={active ? t("deal.proposeReasonRequired") : undefined}>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} required={active} minLength={active ? 3 : 0} maxLength={1000} />
        </Field>
        {error}
        <Button type="submit" className="w-full" disabled={pending}>{t("deal.proposeSend")}</Button>
      </form>
    </Dialog>
  );
}

type Msg = { id: string; sender_id: string; body: string; is_agreement: boolean; created_at: string; sender: { full_name: string } | null };

export function Chat({ deal, me, messages, disabled }: { deal: DealRef; me: string; messages: Msg[]; disabled: boolean }) {
  const t = useTranslations("deal");
  const locale = useLocale();
  const router = useRouter();
  const { pending, run, error } = useRun();
  const [text, setText] = useState("");
  const [agreement, setAgreement] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);
  useEffect(() => {
    const sb = getBrowserClient();
    const ch = sb.channel(`deal:${deal.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "deal_messages", filter: `deal_id=eq.${deal.id}` }, () => router.refresh())
      .subscribe();
    return () => { void sb.removeChannel(ch); };
  }, [deal.id, router]);
  return (
    <div className="flex flex-col">
      <div className="max-h-[420px] min-h-40 space-y-3 overflow-y-auto pr-1">
        {messages.map((m) => {
          const mine = m.sender_id === me;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2 text-sm", mine ? "bg-brand text-brand-ink" : "bg-surface-2", m.is_agreement && "ring-2 ring-warn")}>
                {m.is_agreement ? <div className={cn("mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase", mine ? "opacity-90" : "text-warn")}><Pin className="size-3" />{t("agreement")}</div> : null}
                <div className="whitespace-pre-line">{m.body}</div>
                <div className={cn("mt-1 text-[11px]", mine ? "opacity-75" : "text-subtle")}>{m.sender?.full_name} · {new Date(m.created_at).toLocaleString(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      {!disabled ? (
        <form className="mt-4 space-y-2 border-t border-border pt-4" onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          run(() => sendMessage(deal.id, deal.number, text, agreement), () => { setText(""); setAgreement(false); });
        }}>
          <div className="flex gap-2">
            <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t("messagePlaceholder")} rows={2} maxLength={4000} className="min-h-0"
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }} />
            <Button type="submit" disabled={pending || !text.trim()} aria-label={t("messages")} className="h-auto"><Send className="size-4" /></Button>
          </div>
          <Checkbox checked={agreement} onChange={(e) => setAgreement(e.target.checked)} label={<span className="text-xs text-muted">{t("markAgreement")}</span>} />
          {error}
        </form>
      ) : null}
    </div>
  );
}

export function Documents({ deal, docs, canUpload }: { deal: DealRef; docs: { id: string; file_name: string; storage_path: string; kind: string; created_at: string; size_bytes: number }[]; canUpload: boolean }) {
  const t = useTranslations("deal");
  const te = useTranslations("errors");
  const locale = useLocale();
  const { pending, run, error } = useRun();
  const [dlError, setDlError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <div className="space-y-4">
      {docs.length ? (
        <ul className="divide-y divide-border">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-2.5 text-sm">
              <Paperclip className="size-4 shrink-0 text-subtle" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{d.file_name}</div>
                <div className="text-xs text-muted">{t(`docKind.${d.kind}` as "docKind.other")} · {(d.size_bytes / 1024).toFixed(0)} KB · {new Date(d.created_at).toLocaleDateString(locale)}</div>
              </div>
              <Button variant="ghost" size="sm" onClick={async () => {
                const r = await documentUrl(d.storage_path);
                if (r.ok) window.open(r.data!.url, "_blank", "noopener"); else setDlError(r.error);
              }}><Download className="size-4" /><span className="sr-only">{t("download")}</span></Button>
            </li>
          ))}
        </ul>
      ) : null}
      {dlError ? <Notice tone="bad">{te(dlError as "generic")}</Notice> : null}
      {canUpload ? (
        <form ref={formRef} className="space-y-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          fd.set("dealId", deal.id); fd.set("number", deal.number);
          run(() => uploadDocument(fd), () => formRef.current?.reset());
        }}>
          <div className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
            <Select name="kind" defaultValue="contract">
              {(["contract", "handover_act", "return_act", "invoice", "insurance", "other"] as const).map((k) => <option key={k} value={k}>{t(`docKind.${k}`)}</option>)}
            </Select>
            <Input type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className="py-1.5" />
            <Button type="submit" disabled={pending}><FileUp className="size-4" />{t("upload")}</Button>
          </div>
          <p className="text-xs text-subtle">{t("uploadHint")}</p>
          {error}
        </form>
      ) : null}
    </div>
  );
}

type Ob = { id: string; kind: string; due_date: string; amount_cents: number; description: string; providerPaid: number; reported: number; state: string; cancelled_at: string | null;
  receipts: { id: string; amount_cents: number; received_on: string; method: string; customer_confirmed_at: string | null; customer_disputed_at: string | null }[] };

export function Schedule({ deal, obligations, party, canManage, tone }: { deal: DealRef; obligations: Ob[]; party: "customer" | "provider"; canManage: boolean; tone: Record<string, string> }) {
  const t = useTranslations("deal");
  const te = useTranslations("errors");
  const locale = useLocale();
  const { pending, run, error } = useRun();
  const [payMsg, setPayMsg] = useState<string | null>(null);
  const [showCancelled, setShowCancelled] = useState(false);
  const list = obligations.filter((o) => showCancelled || !o.cancelled_at);
  const m = (c: number) => formatMoney(c, locale);
  return (
    <div className="space-y-3">
      {payMsg ? <Notice tone="neutral">{payMsg}</Notice> : null}
      {error}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-subtle">
            <tr><th className="py-2 pr-3 font-medium">{t("startDate")}</th><th className="py-2 pr-3 font-medium">{t("type")}</th><th className="py-2 pr-3 text-right font-medium">{t("summary.scheduled")}</th><th className="py-2 pr-3 font-medium">{t("finance")}</th><th className="py-2" /></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((o) => {
              const left = Math.max(o.amount_cents - o.providerPaid - o.reported, 0);
              const pendingReceipt = o.receipts.find((r) => !r.customer_confirmed_at && !r.customer_disputed_at);
              return (
                <tr key={o.id} className={o.cancelled_at ? "opacity-50" : ""}>
                  <td className="py-2.5 pr-3 tabular">{new Date(`${o.due_date}T12:00:00`).toLocaleDateString(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", year: "2-digit" })}</td>
                  <td className="py-2.5 pr-3">{t(`obligation.${o.kind}` as "obligation.rent")}{o.kind === "extra" ? <span className="text-muted"> · {o.description}</span> : null}</td>
                  <td className="py-2.5 pr-3 text-right font-medium tabular">{m(o.amount_cents)}</td>
                  <td className="py-2.5 pr-3">
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", tone[o.state])}>{t(`state.${o.state}` as "state.paid")}</span>
                    {o.receipts.map((r) => (
                      <div key={r.id} className="mt-1 text-xs text-muted">
                        {m(r.amount_cents)} · {t(`method.${r.method}` as "method.cash")} · {r.customer_confirmed_at ? t("receiptConfirmed") : r.customer_disputed_at ? <span className="text-bad">{t("receiptDisputed")}</span> : t("receiptWaiting")}
                      </div>
                    ))}
                  </td>
                  <td className="py-2.5 text-right">
                    {!o.cancelled_at && party === "customer" && pendingReceipt ? (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="soft" disabled={pending} onClick={() => run(() => respondReceipt(pendingReceipt.id, deal.number, true))}>{t("receiptConfirm")}</Button>
                        <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => respondReceipt(pendingReceipt.id, deal.number, false))}>{t("receiptDispute")}</Button>
                      </div>
                    ) : null}
                    {!o.cancelled_at && party === "customer" && left > 0 && !pendingReceipt ? (
                      <Button size="sm" variant="secondary" disabled={pending} onClick={async () => {
                        const r = await payObligation(o.id, locale);
                        if (r.ok) window.location.href = r.data!.url; else setPayMsg(r.error === "not_configured" ? t("payNotConnected") : te(r.error as "generic"));
                      }}>{t("pay")}</Button>
                    ) : null}
                    {!o.cancelled_at && canManage && left > 0 ? <ReceiptDialog deal={deal} obligationId={o.id} left={left} /> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {obligations.some((o) => o.cancelled_at) ? (
        <button className="text-xs text-subtle underline" onClick={() => setShowCancelled((v) => !v)}>{t("state.cancelled")} ({obligations.filter((o) => o.cancelled_at).length})</button>
      ) : null}
    </div>
  );
}

function ReceiptDialog({ deal, obligationId, left }: { deal: DealRef; obligationId: string; left: number }) {
  const t = useTranslations("deal");
  const { pending, run, error } = useRun();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ amount: centsToInput(left), date: new Date().toISOString().slice(0, 10), method: "bank_transfer", note: "" });
  return (
    <Dialog open={open} onOpenChange={setOpen} title={t("recordReceipt")} trigger={<Button size="sm" variant="soft">{t("recordReceipt")}</Button>}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => recordReceipt({ obligationId, number: deal.number, ...f }), () => setOpen(false)); }}>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("receiptAmount")}><Input inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></Field>
          <Field label={t("receiptDate")}><Input type="date" max={new Date().toISOString().slice(0, 10)} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></Field>
        </div>
        <Field label={t("receiptMethod")}>
          <Select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>
            {(["bank_transfer", "cash", "card_terminal", "other"] as const).map((k) => <option key={k} value={k}>{t(`method.${k}`)}</option>)}
          </Select>
        </Field>
        <Input placeholder="…" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} maxLength={500} />
        {error}
        <Button type="submit" className="w-full" disabled={pending}>{t("recordReceipt")}</Button>
      </form>
    </Dialog>
  );
}
