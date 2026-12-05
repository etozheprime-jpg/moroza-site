"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEMO_MODE, SITE_URL } from "@/lib/supabase/env";
import { fail, zodFail, type ActionResult } from "@/lib/action";

const email = z.string().trim().toLowerCase().email().max(200);
const password = z.string().min(10).max(128).regex(/[A-Za-zА-Яа-яĄČĘĖĮŠŲŪŽąčęėįšųūž]/).regex(/\d/);

function safeNext(next: unknown, locale: string) {
  const n = typeof next === "string" ? next : "";
  return /^\/(en|lt|ru)\/[\w\-/]*$/.test(n) ? n : `/${locale}/app`;
}

export async function signIn(_: unknown, form: FormData): Promise<ActionResult> {
  const parsed = z.object({ email, password: z.string().min(1).max(128) }).safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { ok: false, error: "invalid_credentials" };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return fail(error);
  redirect(safeNext(form.get("next"), String(form.get("locale") ?? "en")));
}

export async function signUp(_: unknown, form: FormData): Promise<ActionResult> {
  const parsed = z.object({
    email, password,
    full_name: z.string().trim().min(2).max(120),
    role: z.enum(["driver", "fleet", "seller"]),
    locale: z.enum(["en", "lt", "ru"]),
    terms: z.literal("on"),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "password")) return { ok: false, error: "weak_password", fields: { password: "weak" } };
    return zodFail(parsed.error);
  }
  const { email: e, password: p, full_name, role, locale } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: e, password: p,
    options: { data: { full_name, role, locale }, emailRedirectTo: `${SITE_URL}/auth/callback?next=/${locale}/app` },
  });
  if (error) return fail(error);
  if (!data.session) return { ok: true, message: "checkEmail" };
  redirect(role === "fleet" ? `/${locale}/app/fleet/new` : `/${locale}/app`);
}

export async function signOut(form: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const locale = String(form.get("locale") ?? "en");
  redirect(`/${["en", "lt", "ru"].includes(locale) ? locale : "en"}`);
}

export async function forgotPassword(_: unknown, form: FormData): Promise<ActionResult> {
  const parsed = z.object({ email, locale: z.enum(["en", "lt", "ru"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return zodFail(parsed.error);
  const supabase = await createClient();
  // always report success to avoid revealing which emails exist
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/${parsed.data.locale}/reset-password`,
  });
  return { ok: true, message: "forgotSent" };
}

export async function resetPassword(_: unknown, form: FormData): Promise<ActionResult> {
  const parsed = z.object({ password }).safeParse({ password: form.get("password") });
  if (!parsed.success) return { ok: false, error: "weak_password" };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(error);
  return { ok: true, message: "resetDone" };
}

const DEMO_ACCOUNTS = {
  driver: "driver@demo.moroza.app",
  fleet: "fleet@demo.moroza.app",
  seller: "seller@demo.moroza.app",
  admin: "admin@demo.moroza.app",
} as const;

/** Demo login: the password lives only on the server. Disabled when NEXT_PUBLIC_DEMO_MODE is not "true". */
export async function demoLogin(form: FormData) {
  const role = String(form.get("role")) as keyof typeof DEMO_ACCOUNTS;
  const locale = String(form.get("locale") ?? "en");
  const pw = process.env.DEMO_PASSWORD;
  if (!DEMO_MODE || !pw || !(role in DEMO_ACCOUNTS)) redirect(`/${locale}/login?error=demo_disabled`);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: DEMO_ACCOUNTS[role], password: pw! });
  if (error) redirect(`/${locale}/login?error=generic`);
  redirect(role === "admin" ? `/${locale}/admin` : role === "fleet" ? `/${locale}/app/fleet` : role === "seller" ? `/${locale}/app/listings` : `/${locale}/app`);
}
