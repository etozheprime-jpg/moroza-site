"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Dict } from "@/lib/i18n/dictionaries";

type Role = "driver" | "fleet" | "investor";

// UI only. When Supabase is connected: phone → signInWithOtp({ phone }),
// email → signInWithOtp({ email }), Google/Apple → signInWithOAuth(...).
export function LoginForm({ t }: { t: Dict }) {
  const sp = useSearchParams();
  const initial = (["driver", "fleet", "investor"] as Role[]).find((r) => r === sp.get("role")) ?? "driver";
  const [role, setRole] = useState<Role>(initial);
  const [notice, setNotice] = useState(false);
  const input = "h-12 w-full rounded-[10px] border border-line bg-surface px-3 text-[15px] text-ink placeholder:text-muted";
  const demo = (e?: React.FormEvent) => { e?.preventDefault(); setNotice(true); };

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-[14px] text-muted">{t.login.role}</legend>
        <div className="mt-2 grid grid-cols-3 gap-1 rounded-[12px] bg-surface-2 p-1">
          {(["driver", "fleet", "investor"] as Role[]).map((r) => (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)}
              className={`rounded-[10px] px-2 py-2 text-[13px] font-medium leading-tight ${role === r ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {t.login.roles[r]}
            </button>
          ))}
        </div>
      </fieldset>

      <form onSubmit={demo} className="space-y-2">
        <label htmlFor="phone" className="text-[14px] text-muted">{t.login.phone}</label>
        <div className="flex gap-2">
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+370 6xx xxxxx" className={input} />
          <button type="submit" className="btn-primary h-12 shrink-0 rounded-[10px] px-4 text-[15px] font-semibold">{t.login.sendCode}</button>
        </div>
      </form>

      <div className="flex items-center gap-3 text-[13px] text-muted"><span className="h-px flex-1 bg-line" />{t.login.or}<span className="h-px flex-1 bg-line" /></div>

      <div className="grid gap-2">
        <button type="button" onClick={() => demo()} className="flex h-12 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface text-[15px] font-medium text-ink hover:bg-surface-2">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-7.9Z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8l3.6-2.8Z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4Z"/></svg>
          {t.login.google}
        </button>
        <button type="button" onClick={() => demo()} className="flex h-12 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface text-[15px] font-medium text-ink hover:bg-surface-2">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1.1-2.8-4.1ZM13.9 5c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.2 1.1.1 2.3-.6 3-1.5Z"/></svg>
          {t.login.apple}
        </button>
      </div>

      <form onSubmit={demo} className="space-y-2">
        <label htmlFor="email" className="text-[14px] text-muted">{t.login.email}</label>
        <div className="flex gap-2">
          <input id="email" type="email" autoComplete="email" placeholder="vardas@pastas.lt" className={input} />
          <button type="submit" className="h-12 shrink-0 rounded-[10px] border border-line-strong px-4 text-[15px] font-semibold text-ink hover:bg-surface-2">{t.login.sendLink}</button>
        </div>
      </form>

      {notice && <p role="status" className="rounded-[10px] bg-attention-bg px-4 py-3 text-[14px] text-attention">{t.login.demo}</p>}
      <p className="text-[12.5px] text-muted">{t.login.legal}</p>
    </div>
  );
}
