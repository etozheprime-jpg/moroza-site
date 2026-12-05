import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Building2, Car, CheckCircle2, Circle, Clock, FileText, History, MessagesSquare, User, Wallet } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { getDealByNumber, summarize } from "@/lib/data/deals";
import { TIMELINE_STEPS, timelineProgress, isClosed } from "@/lib/domain/deal";
import { formatMoney } from "@/lib/domain/money";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Notice, StatCard } from "@/components/ui/misc";
import { DealStatusBadge, fmtDate, fmtDateTime } from "@/components/app/shared";
import { TermsDiff, TermsView } from "@/components/deal/terms-view";
import { CancelButton, Chat, ConfirmVersion, Documents, ProposeTerms, ProviderActions, Schedule } from "@/components/deal/deal-client";
import { cn } from "@/lib/cn";

const STATE_CLASS: Record<string, string> = {
  paid: "bg-ok-soft text-ok", reported: "bg-brand-soft text-brand", partial: "bg-warn-soft text-warn", overdue: "bg-bad-soft text-bad",
  due_soon: "bg-warn-soft text-warn", upcoming: "bg-neutral-soft text-muted", cancelled: "bg-neutral-soft text-muted",
};

export default async function DealPage({ params }: { params: Promise<{ locale: string; number: string }> }) {
  const { locale: rawLocale, number } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  if (!/^MZ-\d{4}-\d{6}$/.test(number)) notFound();
  const s = (await getSession())!;
  const data = await getDealByNumber(number);
  const t = await getTranslations();
  if (!data) return <Notice tone="bad">{t("deal.noAccess")}</Notice>;
  const { deal, versions, confirmations, events, messages, documents, fees, obligations } = data;

  const party: "customer" | "provider" = deal.customer_id === s.userId ? "customer" : "provider";
  const membership = s.memberships.find((m) => m.org_id === deal.org_id);
  const canManage = party === "provider" && (deal.seller_user_id === s.userId || membership?.role === "owner" || membership?.role === "manager");
  const isAdminView = party === "provider" && !membership && deal.seller_user_id !== s.userId;
  const current = versions.find((v) => v.version === deal.current_version);
  const pending = versions.find((v) => v.version === deal.pending_version);
  const confirmedBy = (v: number, p: "customer" | "provider") => confirmations.find((c) => c.version === v && c.party === p);
  const myConfirmOfPending = pending ? confirmedBy(pending.version, party) : undefined;
  const canConfirm = !!pending && !myConfirmOfPending && !isAdminView && (party === "customer" || canManage);
  const progress = timelineProgress(deal);
  const sum = summarize(obligations);
  const feeTotal = fees.filter((f) => f.status !== "waived").reduce((a, f) => a + f.amount_cents, 0);
  const m = (c: number) => formatMoney(c, locale);
  const partyName = (p: string | null | undefined) => (p === "customer" ? t("deal.partyCustomer") : t("deal.partyProvider"));
  const ref = { id: deal.id, number: deal.number };
  const closed = isClosed(deal.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/app/deals" className="text-sm text-subtle hover:text-ink">← {t("app.myDeals")}</Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
            {t("deal.title", { number: deal.number })}
            <DealStatusBadge status={deal.status} />
            {deal.is_demo ? <Badge>{t("common.demoTag")}</Badge> : null}
          </h1>
          <p className="mt-1 text-muted">{deal.listing?.title} · {t(`offer.${deal.offer_type}`)} · {t("deal.created")} {fmtDate(deal.created_at, locale)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {party === "customer" && ["requested", "received", "terms_proposed", "confirmed", "documents_ready"].includes(deal.status) ? <CancelButton deal={ref} label={t("deal.cancel")} /> : null}
          {!closed && !isAdminView && (party === "customer" || canManage) && (current || pending) ? <ProposeTerms deal={ref} base={(pending ?? current)!.terms} active={deal.status === "active"} /> : null}
        </div>
      </div>

      {/* Timeline */}
      <Card>
        <CardBody>
          <ol className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 xl:grid-cols-8">
            {TIMELINE_STEPS.map((step, i) => {
              const done = i < progress;
              const now = i === progress && !closed;
              return (
                <li key={step} className="flex items-start gap-2 text-xs">
                  {done ? <CheckCircle2 className="size-4 shrink-0 text-ok" /> : now ? <Clock className="size-4 shrink-0 text-brand" /> : <Circle className="size-4 shrink-0 text-subtle" />}
                  <span className={cn(done ? "text-ink" : now ? "font-medium text-brand" : "text-subtle")}>{t(`deal.timeline.${step}`)}</span>
                </li>
              );
            })}
          </ol>
          {deal.status === "rejected" || deal.status === "cancelled" ? <Notice tone="neutral" className="mt-4">{t(`deal.status.${deal.status}`)}{deal.closed_reason ? `: ${deal.closed_reason}` : ""}</Notice> : null}
        </CardBody>
      </Card>

      {canManage ? <ProviderActions deal={ref} status={deal.status} canManage={canManage} startDefault={(current?.terms.start_date as string) ?? new Date().toISOString().slice(0, 10)} /> : null}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          {/* Terms */}
          <Card>
            <CardHeader><CardTitle>{t("deal.terms")}</CardTitle><Badge tone="neutral">{t("deal.versions")}: {versions.length}</Badge></CardHeader>
            <CardBody className="space-y-5">
              {pending ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2"><Badge tone="warn">{t("deal.pendingTerms", { version: pending.version })}</Badge>
                    <span className="text-xs text-muted">{t("deal.proposedBy", { party: partyName(pending.proposed_party) })}{pending.change_reason && pending.change_reason !== "listing_terms" ? ` · ${t("deal.changeReason")}: ${pending.change_reason}` : ""}</span>
                  </div>
                  {current ? <TermsDiff from={current.terms} to={pending.terms} /> : null}
                  <TermsView terms={pending.terms} />
                  <div className="flex flex-wrap gap-3 text-xs">
                    {(["customer", "provider"] as const).map((p) => {
                      const c = confirmedBy(pending.version, p);
                      return <span key={p} className={c ? "text-ok" : "text-subtle"}>{c ? "✓" : "○"} {partyName(p)}{c ? ` · ${fmtDateTime(c.confirmed_at, locale)}` : ` · ${t("deal.notConfirmed")}`}</span>;
                    })}
                  </div>
                  <ConfirmVersion deal={ref} version={pending.version} canConfirm={canConfirm} />
                </div>
              ) : null}
              {current ? (
                <div className={cn("space-y-3", pending && "border-t border-border pt-5")}>
                  <Badge tone="ok">{t("deal.currentTerms", { version: current.version })}</Badge>
                  <TermsView terms={current.terms} />
                  <div className="text-[11px] text-subtle">{t("deal.versionHash")}: <span className="font-mono">{current.terms_hash.slice(0, 16)}…</span> · {t("deal.confirmedBy")}: {(["customer", "provider"] as const).map((p) => { const c = confirmedBy(current.version, p); return c ? `${partyName(p)} ${fmtDateTime(c.confirmed_at, locale)}` : null; }).filter(Boolean).join(", ")}</div>
                </div>
              ) : !pending ? <p className="text-sm text-muted">{t("deal.noTermsYet")}</p> : null}
            </CardBody>
          </Card>

          {/* Payments */}
          {obligations.length ? (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="size-4" />{t("deal.finance")}</CardTitle></CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <StatCard label={t("deal.summary.scheduled")} value={m(sum.scheduled)} />
                  <StatCard label={t("deal.summary.paid")} value={m(sum.paid)} tone="ok" />
                  <StatCard label={t("deal.summary.reported")} value={m(sum.reported)} />
                  <StatCard label={t("deal.summary.outstanding")} value={m(sum.outstanding)} tone={sum.overdue ? "bad" : undefined} hint={sum.overdue ? `${t("deal.summary.overdue")}: ${m(sum.overdue)}` : undefined} />
                </div>
                <Schedule deal={ref} obligations={obligations} party={party} canManage={canManage} tone={STATE_CLASS} />
                <div className="rounded-xl bg-surface-2 px-4 py-3 text-xs text-muted">
                  <span className="font-medium text-ink">{t("deal.fee")}: {m(feeTotal)}</span> — {t("deal.feeHint")}
                </div>
              </CardBody>
            </Card>
          ) : null}

          {/* Documents */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="size-4" />{t("deal.documents")}</CardTitle></CardHeader>
            <CardBody><Documents deal={ref} docs={documents} canUpload={!isAdminView && deal.status !== "rejected" && deal.status !== "cancelled"} /></CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Parties */}
          <Card>
            <CardHeader><CardTitle>{t("deal.parties")}</CardTitle></CardHeader>
            <CardBody className="space-y-4 text-sm">
              <div className="flex gap-3"><User className="size-5 text-subtle" /><div><div className="text-xs text-subtle">{t("deal.customer")}</div><div className="font-medium">{deal.customer?.full_name}</div>{party === "provider" && deal.customer?.phone ? <div className="text-muted">{deal.customer.phone}</div> : null}</div></div>
              <div className="flex gap-3"><Building2 className="size-5 text-subtle" /><div><div className="text-xs text-subtle">{t("deal.provider")}</div><div className="font-medium">{deal.org?.name ?? deal.seller?.full_name}</div>
                {party === "customer" ? <div className="text-muted">{deal.org?.phone ?? deal.seller?.phone ?? ""} {deal.org?.email ? `· ${deal.org.email}` : ""}</div> : null}</div></div>
              <div className="flex gap-3"><Car className="size-5 text-subtle" /><div><div className="text-xs text-subtle">{t("deal.car")}</div><div className="font-medium">{deal.vehicle?.make} {deal.vehicle?.model}, {deal.vehicle?.year}</div><div className="text-muted">{new Intl.NumberFormat(locale).format(deal.vehicle?.mileage_km ?? 0)} km</div></div></div>
              {deal.start_date ? <div className="grid grid-cols-2 gap-2 border-t border-border pt-3"><div><div className="text-xs text-subtle">{t("deal.startDate")}</div>{fmtDate(deal.start_date, locale)}</div><div><div className="text-xs text-subtle">{t("deal.endDate")}</div>{fmtDate(deal.end_date, locale)}</div></div> : null}
              {deal.message ? <p className="rounded-xl bg-surface-2 p-3 text-muted">“{deal.message}”</p> : null}
            </CardBody>
          </Card>

          {/* Chat */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MessagesSquare className="size-4" />{t("deal.messages")}</CardTitle></CardHeader>
            <CardBody><Chat deal={ref} me={s.userId} messages={messages} disabled={isAdminView || deal.status === "rejected" || deal.status === "cancelled"} /></CardBody>
          </Card>

          {/* History */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><History className="size-4" />{t("deal.history")}</CardTitle></CardHeader>
            <CardBody>
              <ol className="relative space-y-3 border-l border-border pl-4 text-sm">
                {[...events].reverse().map((e) => {
                  const d = (e.data ?? {}) as Record<string, unknown>;
                  const values = {
                    party: partyName(d.party as string), version: String(d.version ?? ""),
                    date: d.start_date ? fmtDate(String(d.start_date), locale) : "",
                    amount: typeof d.amount_cents === "number" ? m(d.amount_cents) : "", text: String(d.text ?? ""), file: String(d.file ?? ""),
                  };
                  let text: string;
                  try { text = t(`deal.event.${e.type}` as "deal.event.request_created", values); } catch { text = e.type; }
                  return (
                    <li key={e.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-brand" />
                      <div>{text}</div>
                      <div className="text-xs text-subtle">{fmtDateTime(e.created_at, locale)}</div>
                    </li>
                  );
                })}
              </ol>
            </CardBody>
          </Card>
          <p className="text-xs text-subtle">{t("deal.disclaimer")}</p>
        </div>
      </div>
    </div>
  );
}
