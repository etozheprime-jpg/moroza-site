"use client";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { addMember, createOrganization, removeMember, requestPlan, submitVerification, updateOrganization } from "@/app/actions/account";
import { switchOrg } from "@/app/actions/org-switch";
import { useRouter } from "@/i18n/navigation";
import { slugify } from "@/lib/domain/slug";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";

type City = { id: number; name: string };

export function CreateOrgForm({ cities }: { cities: City[] }) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<{ error: string; fields?: Record<string, string> } | null>(null);
  const [name, setName] = useState("");
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      start(async () => {
        const r = await createOrganization(f);
        if (r.ok) { await switchOrg(r.data!.id); router.push("/app/fleet"); router.refresh(); } else setErr(r);
      });
    }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("fleet.name")} error={err?.fields?.name ? t("errors.validation") : undefined}><Input name="name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t("fleet.slug")} hint={`moroza.app/fleets/${slugify(name) || "…"}`}><Input name="slug" placeholder={slugify(name)} /></Field>
        <Field label={t("fleet.kind")}><Select name="kind" defaultValue="fleet"><option value="fleet">{t("fleet.kindFleet")}</option><option value="dealer">{t("fleet.kindDealer")}</option></Select></Field>
        <Field label={t("fleet.city")}><Select name="city_id" defaultValue={cities[0]?.id}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        <Field label={t("fleet.companyCode")}><Input name="company_code" maxLength={20} /></Field>
        <Field label={t("fleet.vatCode")}><Input name="vat_code" maxLength={20} /></Field>
        <Field label={t("fleet.phone")}><Input name="phone" inputMode="tel" /></Field>
        <Field label={t("fleet.email")}><Input name="email" type="email" /></Field>
      </div>
      <Field label={t("fleet.description")}><Textarea name="description" maxLength={2000} /></Field>
      {err ? <Notice tone="bad">{t(`errors.${err.error}` as "errors.generic")}</Notice> : null}
      <Button type="submit" disabled={pending}>{t("fleet.create")}</Button>
    </form>
  );
}

export function EditOrgForm({ orgId, initial, cities, readOnly }: { orgId: string; initial: Record<string, string>; cities: City[]; readOnly: boolean }) {
  const t = useTranslations();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      start(async () => { const r = await updateOrganization(orgId, f); setMsg(r.ok ? { ok: true, text: t("common.saved") } : { ok: false, text: t(`errors.${r.error}` as "errors.generic") }); });
    }}>
      <fieldset disabled={readOnly} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("fleet.name")}><Input name="name" defaultValue={initial.name} required /></Field>
        <Field label={t("fleet.city")}><Select name="city_id" defaultValue={initial.city_id}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        <Field label={t("fleet.companyCode")}><Input name="company_code" defaultValue={initial.company_code} /></Field>
        <Field label={t("fleet.vatCode")}><Input name="vat_code" defaultValue={initial.vat_code} /></Field>
        <Field label={t("fleet.phone")}><Input name="phone" defaultValue={initial.phone} /></Field>
        <Field label={t("fleet.email")}><Input name="email" type="email" defaultValue={initial.email} /></Field>
        <Field label={t("fleet.website")}><Input name="website" type="url" defaultValue={initial.website} placeholder="https://" /></Field>
        <Field label={t("fleet.address")}><Input name="address" defaultValue={initial.address} /></Field>
        <Field label={t("fleet.description")} className="sm:col-span-2"><Textarea name="description" defaultValue={initial.description} maxLength={2000} /></Field>
      </fieldset>
      {msg ? <Notice tone={msg.ok ? "ok" : "bad"}>{msg.text}</Notice> : null}
      {!readOnly ? <Button type="submit" disabled={pending}>{t("common.save")}</Button> : null}
    </form>
  );
}

export function VerificationForm({ orgId }: { orgId: string }) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (msg?.ok) return <Notice tone="ok">{msg.text}</Notice>;
  return (
    <form className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget); fd.set("orgId", orgId);
      start(async () => { const r = await submitVerification(fd); setMsg(r.ok ? { ok: true, text: t("fleet.verifySent") } : { ok: false, text: t(`errors.${r.error}` as "errors.generic") }); if (r.ok) router.refresh(); });
    }}>
      <Field label={t("fleet.verifyFiles")}><Input type="file" name="files" multiple accept="application/pdf,image/jpeg,image/png,image/webp" className="py-1.5" /></Field>
      <Field label={t("fleet.verifyNote")}><Textarea name="note" maxLength={2000} /></Field>
      {msg ? <Notice tone="bad">{msg.text}</Notice> : null}
      <Button type="submit" disabled={pending}>{t("fleet.verifySubmit")}</Button>
    </form>
  );
}

export function TeamManager({ orgId, members, isOwner, me }: { orgId: string; members: { user_id: string; role: string; name: string }[]; isOwner: boolean; me: string }) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {members.map((m) => (
          <li key={m.user_id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <div><div className="font-medium">{m.name}{m.user_id === me ? " ·" : ""}</div><div className="text-xs text-muted">{t(`fleet.memberRole.${m.role}` as "fleet.memberRole.owner")}</div></div>
            {isOwner && m.role !== "owner" ? <Button size="sm" variant="ghost" disabled={pending} onClick={() => start(async () => { const r = await removeMember(orgId, m.user_id); if (!r.ok) setErr(r.error); router.refresh(); })}>{t("fleet.remove")}</Button> : null}
          </li>
        ))}
      </ul>
      {isOwner ? (
        <form className="grid gap-2 sm:grid-cols-[1fr_160px_auto]" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          start(async () => { const r = await addMember(orgId, String(f.get("email")), String(f.get("role")) as "staff"); if (r.ok) { (e.target as HTMLFormElement).reset(); setErr(null); router.refresh(); } else setErr(r.error); });
        }}>
          <Input name="email" type="email" required placeholder={t("fleet.inviteEmail")} />
          <Select name="role" defaultValue="manager"><option value="manager">{t("fleet.memberRole.manager")}</option><option value="staff">{t("fleet.memberRole.staff")}</option></Select>
          <Button type="submit" disabled={pending}>{t("fleet.invite")}</Button>
        </form>
      ) : null}
      <p className="text-xs text-subtle">{t("fleet.roleHint")}</p>
      {err ? <Notice tone="bad">{t(`errors.${err}` as "errors.generic")}</Notice> : null}
    </div>
  );
}

export function PlanButton({ orgId, plan, label, disabled }: { orgId: string; plan: string; label: string; disabled?: boolean }) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <Button className="w-full" variant="secondary" disabled={disabled || pending} onClick={() => start(async () => { const r = await requestPlan(orgId, plan); if (!r.ok) setErr(r.error); router.refresh(); })}>{label}</Button>
      {err ? <Notice tone="bad">{t(`errors.${err}` as "errors.generic")}</Notice> : null}
    </div>
  );
}
