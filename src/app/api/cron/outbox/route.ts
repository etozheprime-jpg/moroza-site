import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { renderEmail } from "@/lib/email/templates";
import { SITE_URL } from "@/lib/supabase/env";
import en from "../../../../../messages/en.json";
import lt from "../../../../../messages/lt.json";
import ru from "../../../../../messages/ru.json";

const MESSAGES = { en, lt, ru } as const;

/** Sends queued emails. Call from a scheduler with "Authorization: Bearer $CRON_SECRET". */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const db = createServiceClient();
  if (!db) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const { data: queue } = await db.from("email_outbox").select("*").eq("status", "queued").order("created_at").limit(50);
  const key = process.env.RESEND_API_KEY;
  let sent = 0;
  for (const m of queue ?? []) {
    if (!key) {
      await db.from("email_outbox").update({ status: "not_configured" }).eq("id", m.id);
      continue;
    }
    const locale = (["en", "lt", "ru"].includes(m.locale) ? m.locale : "en") as keyof typeof MESSAGES;
    const mail = renderEmail(MESSAGES[locale] as never, m.template, (m.params ?? {}) as Record<string, unknown>, locale, SITE_URL);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "MOROZA <no-reply@moroza.app>", to: m.to_email, subject: mail.subject, html: mail.html, text: mail.text }),
    });
    if (res.ok) {
      sent++;
      await db.from("email_outbox").update({ status: "sent", sent_at: new Date().toISOString(), attempts: m.attempts + 1 }).eq("id", m.id);
    } else {
      await db.from("email_outbox").update({ status: m.attempts >= 4 ? "failed" : "queued", attempts: m.attempts + 1, error: (await res.text()).slice(0, 500) }).eq("id", m.id);
    }
  }
  return NextResponse.json({ processed: queue?.length ?? 0, sent });
}
