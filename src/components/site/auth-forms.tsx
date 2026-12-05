"use client";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { forgotPassword, resetPassword, signIn, signUp } from "@/app/actions/auth";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import type { ActionResult } from "@/lib/action";

function useErr() {
  const te = useTranslations("errors");
  return (s: ActionResult | undefined) => (s && !s.ok && s.error !== "validation" ? <Notice tone="bad">{te(s.error as "generic")}</Notice> : null);
}

export function LoginForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const sp = useSearchParams();
  const [state, action, pending] = useActionState(signIn, undefined);
  const err = useErr();
  const te = useTranslations("errors");
  const urlError = sp.get("error");
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={sp.get("next") ?? ""} />
      <Field label={t("email")} htmlFor="email"><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
      <Field label={t("password")} htmlFor="password"><Input id="password" name="password" type="password" autoComplete="current-password" required /></Field>
      {err(state)}
      {urlError ? <Notice tone="bad">{te(urlError as "generic")}</Notice> : null}
      <Button type="submit" className="w-full" disabled={pending}>{t("loginButton")}</Button>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-muted hover:text-ink">{t("forgot")}</Link>
        <Link href="/register" className="font-medium text-brand">{t("registerButton")}</Link>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const t = useTranslations("auth");
  const te = useTranslations("errors");
  const locale = useLocale();
  const [role, setRole] = useState<"driver" | "fleet" | "seller">("driver");
  const [state, action, pending] = useActionState(signUp, undefined);
  const err = useErr();
  if (state?.ok && state.message === "checkEmail") return <Notice tone="ok">{t("checkEmail")}</Notice>;
  const f = state && !state.ok ? state.fields ?? {} : {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="role" value={role} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("role")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["driver", "fleet", "seller"] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={role === r}
              className={cn("rounded-xl border p-3 text-left text-sm transition-colors", role === r ? "border-brand bg-brand-soft" : "border-border hover:bg-surface-2")}>
              <div className="font-medium">{t(r === "driver" ? "roleDriver" : r === "fleet" ? "roleFleet" : "roleSeller")}</div>
              <div className="mt-0.5 text-xs text-muted">{t(r === "driver" ? "roleDriverHint" : r === "fleet" ? "roleFleetHint" : "roleSellerHint")}</div>
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={t("fullName")} htmlFor="full_name" error={f.full_name ? te("validation") : undefined}><Input id="full_name" name="full_name" required minLength={2} maxLength={120} autoComplete="name" /></Field>
      <Field label={t("email")} htmlFor="email" error={f.email ? te("validation") : undefined}><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      <Field label={t("password")} htmlFor="password" hint={t("passwordHint")} error={f.password ? te("weak_password") : undefined}><Input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
      <Checkbox name="terms" required label={t.rich("terms", {
        terms: (c) => <Link href="/legal/terms" className="underline" target="_blank">{c}</Link>,
        privacy: (c) => <Link href="/legal/privacy" className="underline" target="_blank">{c}</Link>,
      })} />
      {err(state)}
      <Button type="submit" className="w-full" disabled={pending}>{t("registerButton")}</Button>
      <p className="text-center text-sm text-muted">{t("haveAccount")} <Link href="/login" className="font-medium text-brand">{t("loginButton")}</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(forgotPassword, undefined);
  if (state?.ok) return <Notice tone="ok">{t("forgotSent")}</Notice>;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("email")} htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      <Button type="submit" className="w-full" disabled={pending}>{t("forgotButton")}</Button>
    </form>
  );
}

export function ResetForm() {
  const t = useTranslations("auth");
  const [state, action, pending] = useActionState(resetPassword, undefined);
  const err = useErr();
  if (state?.ok) return <div className="space-y-4"><Notice tone="ok">{t("resetDone")}</Notice><Button asChild className="w-full"><Link href="/app">{t("loginButton")}</Link></Button></div>;
  return (
    <form action={action} className="space-y-4">
      <Field label={t("password")} htmlFor="password" hint={t("passwordHint")}><Input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
      {err(state)}
      <Button type="submit" className="w-full" disabled={pending}>{t("resetButton")}</Button>
    </form>
  );
}
