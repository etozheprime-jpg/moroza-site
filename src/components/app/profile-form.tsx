"use client";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { addSelfRole, updateProfile } from "@/app/actions/account";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";

export function ProfileForm({ initial, cities }: { initial: { full_name: string; phone: string; city_id: string; locale: string; email_enabled: boolean; email: string }; cities: { id: number; name: string }[] }) {
  const t = useTranslations();
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      start(async () => {
        const r = await updateProfile(f);
        setMsg(r.ok ? { ok: true, text: t("app.profileSaved") } : { ok: false, text: t(`errors.${r.error}` as "errors.generic") });
        if (r.ok && f.locale !== initial.locale) router.replace("/app/profile", { locale: f.locale as "en" });
      });
    }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("auth.fullName")}><Input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} required /></Field>
        <Field label={t("auth.email")}><Input value={f.email} disabled /></Field>
        <Field label={t("app.phone")}><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" placeholder="+370" /></Field>
        <Field label={t("app.city")}>
          <Select value={f.city_id} onChange={(e) => setF({ ...f, city_id: e.target.value })}>
            <option value="">—</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label={t("app.preferredLanguage")}>
          <Select value={f.locale} onChange={(e) => setF({ ...f, locale: e.target.value })}>
            <option value="en">English</option><option value="lt">Lietuvių</option><option value="ru">Русский</option>
          </Select>
        </Field>
      </div>
      <Checkbox checked={f.email_enabled} onChange={(e) => setF({ ...f, email_enabled: e.target.checked })} label={<span>{t("app.emailNotifications")} <span className="block text-xs text-subtle">{t("app.emailNotificationsHint")}</span></span>} />
      {msg ? <Notice tone={msg.ok ? "ok" : "bad"}>{msg.text}</Notice> : null}
      <Button type="submit" disabled={pending}>{t("common.save")}</Button>
    </form>
  );
}

export function AddRoleButton({ role, label }: { role: "seller" | "driver"; label: string }) {
  const [pending, start] = useTransition();
  return <Button variant="secondary" disabled={pending} onClick={() => start(async () => { await addSelfRole(role); })}>{label}</Button>;
}
