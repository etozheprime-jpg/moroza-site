"use client";
import * as D from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { LangSwitch } from "./lang-switch";

const ITEMS = [
  ["/rent", "rent"], ["/rent-to-own", "rentToOwn"], ["/buy", "buy"], ["/fleets", "fleets"],
  ["/how-it-works", "howItWorks"], ["/business", "business"], ["/pricing", "pricing"], ["/about", "about"], ["/contact", "contact"],
] as const;

export function MobileMenu({ loggedIn }: { loggedIn: boolean }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  return (
    <D.Root open={open} onOpenChange={setOpen}>
      <D.Trigger className="grid size-9 place-items-center rounded-xl hover:bg-surface-2 lg:hidden" aria-label={tc("openMenu")}>
        <Menu className="size-5" />
      </D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <D.Content className="fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-surface p-5 shadow-[var(--shadow-pop)]">
          <div className="mb-6 flex items-center justify-between">
            <D.Title className="text-sm font-semibold uppercase tracking-widest text-subtle">MOROZA</D.Title>
            <D.Description className="sr-only">{tc("openMenu")}</D.Description>
            <D.Close className="rounded-lg p-1 hover:bg-surface-2" aria-label={tc("close")}><X className="size-5" /></D.Close>
          </div>
          <nav className="flex flex-col" onClick={() => setOpen(false)}>
            {ITEMS.map(([href, key]) => (
              <Link key={href} href={href} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-surface-2">{t(key)}</Link>
            ))}
          </nav>
          <div className="mt-auto space-y-3" onClick={() => setOpen(false)}>
            <LangSwitch />
            {loggedIn ? (
              <Button asChild className="w-full"><Link href="/app">{t("dashboard")}</Link></Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="secondary"><Link href="/login">{t("login")}</Link></Button>
                <Button asChild><Link href="/register">{t("register")}</Link></Button>
              </div>
            )}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
