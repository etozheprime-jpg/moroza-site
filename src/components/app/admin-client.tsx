"use client";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import * as A from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";

function useAdmin() {
  const router = useRouter();
  const t = useTranslations("errors");
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) => start(async () => {
    const r = await fn(); if (r.ok) { setErr(null); after?.(); router.refresh(); } else setErr(r.error ?? "generic");
  });
  return { pending, run, err: err ? <Notice tone="bad" className="mt-2">{t(err as "generic")}</Notice> : null };
}

export function ModerateButtons({ id }: { id: string }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => run(() => A.moderateListing(id, true))}>{t("approve")}</Button>
      <Dialog title={t("reject")} trigger={<Button size="sm" variant="ghost" className="text-bad">{t("reject")}</Button>}>
        <Field label={t("rejectReason")}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} required /></Field>
        <Button className="mt-3 w-full" variant="danger" disabled={pending || !reason.trim()} onClick={() => run(() => A.moderateListing(id, false, reason))}>{t("reject")}</Button>
        {err}
      </Dialog>
      {err}
    </div>
  );
}

export function VerificationButtons({ id, docs }: { id: string; docs: string[] }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  const [note, setNote] = useState("");
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {docs.map((p, i) => <Button key={p} size="sm" variant="ghost" onClick={async () => { const r = await A.verificationDocUrl(p); if (r.ok) window.open(r.data!.url, "_blank", "noopener"); }}>{t("documents")} {i + 1}</Button>)}
      </div>
      <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("resolution")} />
      <div className="flex gap-2">
        <Button size="sm" disabled={pending} onClick={() => run(() => A.reviewVerification(id, true, note))}>{t("approve")}</Button>
        <Button size="sm" variant="ghost" className="text-bad" disabled={pending} onClick={() => run(() => A.reviewVerification(id, false, note))}>{t("reject")}</Button>
      </div>
      {err}
    </div>
  );
}

export function OrgStatusButtons({ id, status }: { id: string; status: string }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  return (
    <div>
      {status === "suspended"
        ? <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => A.setOrgStatus(id, "unverified"))}>{t("activate")}</Button>
        : <Button size="sm" variant="ghost" className="text-bad" disabled={pending} onClick={() => run(() => A.setOrgStatus(id, "suspended"))}>{t("suspend")}</Button>}
      {err}
    </div>
  );
}

export function UserControls({ id, blocked, adminRole, canSetRole }: { id: string; blocked: boolean; adminRole: string | null; canSetRole: boolean }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2">
      {blocked ? <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => A.blockUser(id, false))}>{t("unblock")}</Button> : (
        <Dialog title={t("block")} trigger={<Button size="sm" variant="ghost" className="text-bad">{t("block")}</Button>}>
          <Field label={t("blockReason")}><Input value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <Button className="mt-3 w-full" variant="danger" disabled={pending} onClick={() => run(() => A.blockUser(id, true, reason))}>{t("block")}</Button>
        </Dialog>
      )}
      {canSetRole ? (
        <Select className="h-8 w-44 text-xs" value={adminRole ?? ""} disabled={pending} onChange={(e) => run(() => A.setAdminRole(id, e.target.value))} aria-label={t("setRole")}>
          <option value="">{t("noRole")}</option>
          {(["super_admin", "admin", "moderator", "support", "finance_manager"] as const).map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
        </Select>
      ) : null}
      {err}
    </div>
  );
}

export function CommissionRow({ offer, rate, fixed, cap, label }: { offer: "rent" | "rent_to_own" | "sale"; rate: string; fixed: string; cap: string; label: string }) {
  const t = useTranslations();
  const { pending, run, err } = useAdmin();
  const [f, setF] = useState({ rate, fixed, cap });
  return (
    <form className="grid items-end gap-2 sm:grid-cols-[1fr_100px_100px_100px_auto]" onSubmit={(e) => { e.preventDefault(); run(() => A.updateCommission(offer, f.rate, f.fixed, f.cap)); }}>
      <div className="font-medium">{label}</div>
      <Field label={t("admin.rate")}><Input value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} /></Field>
      <Field label={t("admin.fixed")}><Input value={f.fixed} onChange={(e) => setF({ ...f, fixed: e.target.value })} /></Field>
      <Field label={t("admin.cap")}><Input value={f.cap} onChange={(e) => setF({ ...f, cap: e.target.value })} /></Field>
      <Button type="submit" size="sm" disabled={pending}>{t("common.save")}</Button>
      {err}
    </form>
  );
}

export function SubscriptionControls({ orgId, plans, requested }: { orgId: string; plans: { code: string; name: string }[]; requested: string | null }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  const [plan, setPlan] = useState(requested ?? plans[0]?.code);
  return (
    <div className="flex items-center gap-2">
      <Select className="h-8 w-32 text-xs" value={plan} onChange={(e) => setPlan(e.target.value)}>{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</Select>
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => A.setSubscription(orgId, plan, "active"))}>{t("activatePlan")}</Button>
      {err}
    </div>
  );
}

export function PlanRow({ p }: { p: { code: string; name: string; price: string; max_listings: number; max_members: number; active: boolean } }) {
  const t = useTranslations();
  const { pending, run, err } = useAdmin();
  const [f, setF] = useState({ price: p.price, max_listings: String(p.max_listings), max_members: String(p.max_members), active: p.active });
  return (
    <form className="grid items-end gap-2 sm:grid-cols-[100px_1fr_1fr_1fr_auto_auto]" onSubmit={(e) => { e.preventDefault(); run(() => A.updatePlan(p.code, f)); }}>
      <div className="font-semibold">{p.name}</div>
      <Field label={t("admin.price")}><Input value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
      <Field label={t("admin.maxListings")}><Input value={f.max_listings} onChange={(e) => setF({ ...f, max_listings: e.target.value })} /></Field>
      <Field label={t("admin.maxMembers")}><Input value={f.max_members} onChange={(e) => setF({ ...f, max_members: e.target.value })} /></Field>
      <Checkbox checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} label={t("admin.active")} className="pb-2" />
      <Button type="submit" size="sm" disabled={pending}>{t("common.save")}</Button>
      {err}
    </form>
  );
}

export function PromoRow({ p }: { p: { code: string; price: string; duration_days: number; active: boolean; label: string } }) {
  const t = useTranslations();
  const { pending, run, err } = useAdmin();
  const [f, setF] = useState({ price: p.price, days: String(p.duration_days), active: p.active });
  return (
    <form className="grid items-end gap-2 sm:grid-cols-[1fr_100px_100px_auto_auto]" onSubmit={(e) => { e.preventDefault(); run(() => A.updatePromoProduct(p.code, f.price, f.days, f.active)); }}>
      <div className="text-sm font-medium">{p.label}</div>
      <Field label={t("admin.price")}><Input value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
      <Field label={t("admin.duration")}><Input value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></Field>
      <Checkbox checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} label={t("admin.active")} className="pb-2" />
      <Button type="submit" size="sm" disabled={pending}>{t("common.save")}</Button>
      {err}
    </form>
  );
}

export function ReportControls({ id, status }: { id: string; status: string }) {
  const t = useTranslations("admin");
  const { pending, run, err } = useAdmin();
  const [res, setRes] = useState("");
  return (
    <div className="space-y-2">
      <Input value={res} onChange={(e) => setRes(e.target.value)} placeholder={t("resolution")} />
      <div className="flex flex-wrap gap-1">
        {(["in_review", "resolved", "dismissed"] as const).filter((s) => s !== status).map((s) => (
          <Button key={s} size="sm" variant={s === "resolved" ? "primary" : "secondary"} disabled={pending} onClick={() => run(() => A.updateReport(id, s, res))}>{t(`reportStatus.${s}`)}</Button>
        ))}
      </div>
      {err}
    </div>
  );
}

export function FaqEditor({ item, locale }: { item?: { id: string; question: string; answer: string; audience: string; sort: number; published: boolean }; locale: string }) {
  const t = useTranslations();
  const { pending, run, err } = useAdmin();
  const [f, setF] = useState(item ?? { id: undefined as unknown as string, question: "", answer: "", audience: "all", sort: 99, published: true });
  return (
    <form className="space-y-2 rounded-xl border border-border p-3" onSubmit={(e) => { e.preventDefault(); run(() => A.saveFaq({ ...f, id: item?.id, locale, sort: Number(f.sort) }), () => { if (!item) setF({ ...f, question: "", answer: "" }); }); }}>
      <Input value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} placeholder={t("admin.question")} required />
      <Textarea value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} placeholder={t("admin.answer")} required />
      <div className="flex flex-wrap items-center gap-2">
        <Select className="h-8 w-32 text-xs" value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })}>{["all", "driver", "fleet", "seller"].map((a) => <option key={a} value={a}>{a}</option>)}</Select>
        <Input className="h-8 w-20" type="number" value={f.sort} onChange={(e) => setF({ ...f, sort: Number(e.target.value) })} />
        <Checkbox checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} label={t("admin.active")} />
        <Button type="submit" size="sm" disabled={pending}>{item ? t("common.save") : t("admin.addFaq")}</Button>
        {item ? <Button type="button" size="sm" variant="ghost" className="text-bad" disabled={pending} onClick={() => run(() => A.deleteFaq(item.id))}>{t("common.delete")}</Button> : null}
      </div>
      {err}
    </form>
  );
}
