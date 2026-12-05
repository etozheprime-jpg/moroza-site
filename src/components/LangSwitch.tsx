"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { allLangs, langLabel, type Lang } from "@/lib/i18n/config";

// Swaps the {lang} segment of /{country}/{lang}/... and keeps the rest of the path.
export function LangSwitch({ country, lang }: { country: string; lang: Lang }) {
  const pathname = usePathname() || `/${country}/${lang}/`;
  const parts = pathname.split("/");
  const idx = parts.indexOf(country);
  return (
    <div className="flex items-center rounded-[10px] border border-line p-0.5 text-[13px] font-medium">
      {allLangs.map((l) => {
        const p = [...parts];
        if (idx >= 0) p[idx + 1] = l;
        const href = idx >= 0 ? p.join("/") : `/${country}/${l}/`;
        return (
          <Link
            key={l}
            href={href}
            hrefLang={l}
            aria-current={l === lang ? "true" : undefined}
            className={`rounded-[8px] px-2 py-1 ${l === lang ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"}`}
          >
            {langLabel[l]}
          </Link>
        );
      })}
    </div>
  );
}
