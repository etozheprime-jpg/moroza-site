"use client";
import Link from "next/link";
import { useActionState } from "react";
import { submitApplication, type ApplyState } from "@/lib/actions";
import type { Dict, Locale } from "@/lib/i18n";

export function ApplyForm({ t, lang, car }: { t: Dict; lang: Locale; car: string }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, { ok: false, errors: {} });
  const e = state.errors;
  if (state.sent)
    return (
      <div className="success" role="status">
        <h2>✓ {t.apply.okH}</h2>
        <p>{t.apply.okP}</p>
        <Link href={`/${lang}/cars`} className="btn btn-ghost">{t.common.back}</Link>
      </div>
    );
  return (
    <form action={action} className="form panel" noValidate>
      {Object.keys(e).length > 0 && <p className="form-error" role="alert">{t.apply.err}</p>}
      <input type="hidden" name="car" value={car} />
      <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className={`field ${e.name ? "invalid" : ""}`}>
        <span>{t.apply.name} *</span>
        <input id="ap-name" name="name" autoComplete="name" required aria-invalid={!!e.name} />
        {e.name && <small>{t.apply.errName}</small>}
      </label>
      <label className={`field ${e.phone ? "invalid" : ""}`}>
        <span>{t.apply.phone} *</span>
        <input id="ap-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+370 600 00000" required aria-invalid={!!e.phone} />
        {e.phone && <small>{t.apply.errPhone}</small>}
      </label>
      <label className={`field ${e.email ? "invalid" : ""}`}>
        <span>{t.apply.email}</span>
        <input id="ap-email" name="email" type="email" autoComplete="email" />
      </label>
      <label className="field">
        <span>{t.apply.exp}</span>
        <select id="ap-exp" name="exp" defaultValue="2-5"><option value="0-2">&lt; 2</option><option value="2-5">2–5</option><option value="5+">5+</option></select>
      </label>
      <fieldset className="field">
        <legend>{t.apply.licence}</legend>
        <div className="seg">
          <label><input type="radio" name="licence" value="yes" defaultChecked /><span>{t.apply.licYes}</span></label>
          <label><input type="radio" name="licence" value="no" /><span>{t.apply.licNo}</span></label>
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>{t.apply.platform}</legend>
        <div className="seg">
          {["Bolt", "Uber", t.apply.both].map((p, i) => (
            <label key={p}><input type="radio" name="platform" value={["bolt", "uber", "both"][i]} defaultChecked={i === 2} /><span>{p}</span></label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>{t.apply.start}</span>
        <input id="ap-start" name="start" type="date" />
      </label>
      <label className="field">
        <span>{t.apply.lang}</span>
        <select id="ap-lang" name="lang" defaultValue={lang}><option value="lt">Lietuvių</option><option value="ru">Русский</option><option value="en">English</option></select>
      </label>
      <label className="field full">
        <span>{t.apply.msg}</span>
        <textarea id="ap-msg" name="msg" rows={3} maxLength={1000} />
      </label>
      <label className={`check full ${e.consent ? "invalid" : ""}`}>
        <input id="ap-consent" type="checkbox" name="consent" required />
        <span>{t.apply.consent} <Link href={`/${lang}/privacy`}>{t.apply.privacy}</Link>{e.consent && <small className="d-block">{t.apply.errConsent}</small>}</span>
      </label>
      <button className="btn btn-primary btn-block full" disabled={pending}>{pending ? t.apply.sending : t.apply.send}</button>
    </form>
  );
}
