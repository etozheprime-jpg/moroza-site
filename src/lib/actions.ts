"use server";

export type ApplyState = { ok: boolean; errors: Record<string, true>; sent?: boolean };

/** Saves a driver application. Writes to Supabase when configured; otherwise only validates (demo). */
export async function submitApplication(_: ApplyState, fd: FormData): Promise<ApplyState> {
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  const errors: Record<string, true> = {};
  if (v("name").length < 3) errors.name = true;
  if (!/^\+?[\d\s()-]{8,}$/.test(v("phone"))) errors.phone = true;
  if (v("email") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) errors.email = true;
  if (fd.get("consent") !== "on") errors.consent = true;
  if (v("website")) return { ok: true, errors: {}, sent: true }; // honeypot: silently drop bots
  if (Object.keys(errors).length) return { ok: false, errors };

  const row = {
    car_slug: v("car"),
    name: v("name"),
    phone: v("phone"),
    email: v("email") || null,
    experience: v("exp"),
    has_licence: v("licence") === "yes",
    platform: v("platform"),
    start_date: v("start") || null,
    language: v("lang"),
    message: v("msg").slice(0, 1000) || null,
  };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (url && key) {
    const res = await fetch(`${url}/rest/v1/applications`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    });
    if (!res.ok) return { ok: false, errors: { server: true } };
  }
  return { ok: true, errors: {}, sent: true };
}
