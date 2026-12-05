"use client";
import * as D from "@radix-ui/react-dialog";
import { Menu, X, Bell, Building2, Car, CreditCard, FileText, Heart, LayoutDashboard, ListChecks, LogOut, Receipt, Shield, Tag, User, Users, Wallet, Handshake, BadgePercent } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { signOut } from "@/app/actions/auth";
import { switchOrg } from "@/app/actions/org-switch";
import { cn } from "@/lib/cn";

type Item = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };
const ICONS = { LayoutDashboard, Handshake, CreditCard, FileText, Heart, Bell, User, Car, Users, Wallet, Receipt, Building2, Tag, ListChecks, Shield, BadgePercent };

export type NavGroup = { title?: string; items: Item[] };

export function AppNav({ groups, orgs, activeOrg, admin, unread }: {
  groups: NavGroup[]; orgs: { id: string; name: string }[]; activeOrg?: string; admin: boolean; unread: number;
}) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const locale = useLocale();
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/"));
  return (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto p-4" aria-label="Dashboard">
      {orgs.length > 1 ? (
        <select className="h-9 rounded-xl border border-border bg-surface px-2 text-sm" value={activeOrg} onChange={(e) => switchOrg(e.target.value)} aria-label="Organization">
          {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      ) : null}
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title ? <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-subtle">{g.title}</div> : null}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const Icon = ICONS[it.icon];
              const active = isActive(it.href);
              return (
                <li key={it.href}>
                  <Link href={it.href as never} className={cn("flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors", active ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-ink")}>
                    <Icon className="size-[18px]" />{it.label}
                    {it.href === "/app/notifications" && unread ? <span className="ml-auto rounded-full bg-brand px-1.5 text-xs text-brand-ink tabular">{unread}</span> : null}
                    {it.badge ? <span className="ml-auto rounded-full bg-warn-soft px-1.5 text-xs text-warn tabular">{it.badge}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="mt-auto space-y-0.5 border-t border-border pt-4">
        {admin ? <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-ink"><Shield className="size-[18px]" />{t("admin")}</Link> : null}
        <form action={signOut}>
          <input type="hidden" name="locale" value={locale} />
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-ink"><LogOut className="size-[18px]" />{t("logout")}</button>
        </form>
      </div>
    </nav>
  );
}

export function BottomNav({ items, unread, ...navProps }: { items: Item[]; unread: number; groups: NavGroup[]; orgs: { id: string; name: string }[]; activeOrg?: string; admin: boolean }) {
  const pathname = usePathname();
  const tc = useTranslations("common");
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Dashboard">
      <ul className="grid grid-cols-5">
        {items.slice(0, 4).map((it) => {
          const Icon = ICONS[it.icon];
          const active = it.href === "/app" ? pathname === "/app" : pathname.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link href={it.href as never} className={cn("relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium", active ? "text-brand" : "text-subtle")}>
                <Icon className="size-5" />
                <span className="max-w-full truncate px-1">{it.label}</span>
                {it.href === "/app/notifications" && unread ? <span className="absolute right-1/4 top-1 size-2 rounded-full bg-brand" /> : null}
              </Link>
            </li>
          );
        })}
        <li>
          <D.Root>
            <D.Trigger className="flex w-full flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-subtle"><Menu className="size-5" /><span>{tc("menu")}</span></D.Trigger>
            <D.Portal>
              <D.Overlay className="fixed inset-0 z-50 bg-ink/40" />
              <D.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] rounded-t-3xl bg-surface pb-[env(safe-area-inset-bottom)]">
                <div className="flex items-center justify-between px-5 pt-4">
                  <D.Title className="text-sm font-semibold uppercase tracking-widest text-subtle">MOROZA</D.Title>
                  <D.Description className="sr-only">{tc("openMenu")}</D.Description>
                  <D.Close className="rounded-lg p-1 hover:bg-surface-2" aria-label={tc("close")}><X className="size-5" /></D.Close>
                </div>
                <div className="max-h-[75dvh]"><AppNav {...navProps} unread={unread} /></div>
              </D.Content>
            </D.Portal>
          </D.Root>
        </li>
      </ul>
    </nav>
  );
}
