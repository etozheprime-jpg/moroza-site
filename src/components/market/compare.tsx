"use client";
import { GitCompareArrows } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const KEY = "moroza.compare";
const listeners = new Set<() => void>();
function read(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
function write(ids: string[]) {
  try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, 4))); } catch {}
  listeners.forEach((l) => l());
}
export function useCompare() {
  const raw = useSyncExternalStore(
    (cb) => { listeners.add(cb); window.addEventListener("storage", cb); return () => { listeners.delete(cb); window.removeEventListener("storage", cb); }; },
    () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } },
    () => "[]",
  );
  const ids: string[] = JSON.parse(raw);
  return {
    ids,
    toggle: (id: string) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-4)),
    remove: (id: string) => write(ids.filter((x) => x !== id)),
  };
}

export function CompareToggle({ id }: { id: string }) {
  const t = useTranslations("catalog");
  const { ids, toggle } = useCompare();
  const on = ids.includes(id);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); toggle(id); }}
      aria-pressed={on}
      title={t("compare")}
      className={cn("grid size-8 place-items-center rounded-full shadow-sm backdrop-blur transition-colors", on ? "bg-brand text-brand-ink" : "bg-surface/90 text-muted hover:text-ink")}
    >
      <GitCompareArrows className="size-4" />
      <span className="sr-only">{t("compare")}</span>
    </button>
  );
}

export function CompareBar() {
  const t = useTranslations("catalog");
  const { ids } = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || ids.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <Link href={{ pathname: "/compare", query: { ids: ids.join(",") } }} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg shadow-[var(--shadow-pop)]">
        <GitCompareArrows className="size-4" />{t("compareCount", { count: ids.length })}
      </Link>
    </div>
  );
}

export { read as readCompare };
