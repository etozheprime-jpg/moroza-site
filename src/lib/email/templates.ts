import "server-only";
import { formatMoney } from "@/lib/domain/money";

type Messages = { notify: Record<string, string>; emails: Record<string, string>; deal: { status: Record<string, string> } };

/** Very small ICU-ish formatter for email subjects (select + simple placeholders). */
export function fill(template: string, params: Record<string, unknown>, locale: string) {
  return template
    .replace(/\{(\w+), select, ([^}]*\{[^}]*\}[^}]*\{[^}]*\})\}/g, (_, key, body: string) => {
      const opts = Object.fromEntries([...body.matchAll(/(\w+) \{([^}]*)\}/g)].map((m) => [m[1], m[2]]));
      return opts[String(params[key])] ?? opts.other ?? "";
    })
    .replace(/\{(\w+)\}/g, (_, k) => {
      const v = params[k];
      if (k === "amount" && typeof params.amount_cents === "number") return formatMoney(params.amount_cents as number, locale);
      return v == null ? "" : String(v);
    });
}

export function renderEmail(m: Messages, template: string, params: Record<string, unknown>, locale: string, siteUrl: string) {
  const p = { ...params } as Record<string, unknown>;
  if (template === "deal_status" && typeof p.status === "string") p.status = m.deal.status[p.status] ?? p.status;
  const subject = fill(m.notify[template] ?? template, p, locale);
  const link = typeof p.link === "string" ? `${siteUrl}/${locale}${p.link}` : siteUrl;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f5f7fa;padding:24px;color:#0b1220">
<div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e2e7ef">
<div style="font-weight:700;letter-spacing:.08em;margin-bottom:20px">MOROZA</div>
<p>${esc(m.emails.greeting)}</p><p style="font-size:16px">${esc(subject)}</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#1d4ed8;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">${esc(m.emails.openDeal)}</a></p>
<p style="color:#7a8496;font-size:12px;margin-top:28px">${esc(m.emails.footer)}</p></div></body></html>`;
  return { subject, html, text: `${subject}\n\n${link}` };
}
