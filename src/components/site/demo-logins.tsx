import { getLocale, getTranslations } from "next-intl/server";
import { Building2, Car, ShieldCheck, Tag } from "lucide-react";
import { demoLogin } from "@/app/actions/auth";
import { DEMO_MODE } from "@/lib/supabase/env";

export async function DemoLogins() {
  if (!DEMO_MODE || !process.env.DEMO_PASSWORD) return null;
  const t = await getTranslations("auth");
  const locale = await getLocale();
  const roles = [["driver", Car, t("demoDriver")], ["fleet", Building2, t("demoFleet")], ["seller", Tag, t("demoSeller")], ["admin", ShieldCheck, t("demoAdmin")]] as const;
  return (
    <div className="rounded-3xl border border-dashed border-border bg-surface/60 p-5">
      <div className="text-sm font-semibold">{t("demoTitle")}</div>
      <p className="text-xs text-muted">{t("demoText")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {roles.map(([r, Icon, label]) => (
          <form key={r} action={demoLogin}>
            <input type="hidden" name="role" value={r} />
            <input type="hidden" name="locale" value={locale} />
            <button className="flex w-full items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm hover:border-brand/50"><Icon className="size-4 text-brand" />{label}</button>
          </form>
        ))}
      </div>
    </div>
  );
}
