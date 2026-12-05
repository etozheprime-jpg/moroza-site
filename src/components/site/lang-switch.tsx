"use client";
import { useLocale, useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const LABEL = { en: "EN", lt: "LT", ru: "RU" } as const;

export function LangSwitch({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const pathname = usePathname();
  const params = useParams();
  const search = useSearchParams();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={t("language")} className={cn("inline-flex rounded-xl bg-surface-2 p-0.5 text-xs font-semibold", pending && "opacity-60", className)}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === locale}
          onClick={() => start(() => {
            const query = Object.fromEntries(search.entries());
            router.replace({ pathname, params, query } as never, { locale: l });
          })}
          className={cn("rounded-[10px] px-2 py-1 transition-colors", l === locale ? "bg-surface text-ink shadow-sm" : "text-subtle hover:text-ink")}
        >
          {LABEL[l]}
        </button>
      ))}
    </div>
  );
}
