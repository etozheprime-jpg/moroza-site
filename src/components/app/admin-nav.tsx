"use client";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export function AdminNav({ items }: { items: { key: string; href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav className="sticky top-14 z-20 flex gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 lg:h-[calc(100dvh-3.5rem)] lg:w-56 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:p-4" aria-label="Admin">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return <Link key={i.key} href={i.href as never} className={cn("whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium", active ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-ink")}>{i.label}</Link>;
      })}
    </nav>
  );
}
