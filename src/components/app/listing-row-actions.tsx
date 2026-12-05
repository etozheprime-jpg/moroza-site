"use client";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { requestPromotion, setListingStatus } from "@/app/actions/listings";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/misc";

export function ListingRowActions({ id, status, products, canManage }: { id: string; status: string; products: { code: string; label: string }[]; canManage: boolean }) {
  const t = useTranslations("listings");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  if (!canManage) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {status === "approved" ? (
        <Dialog title={t("promote")} trigger={<Button size="sm" variant="soft">{t("promote")}</Button>}>
          <div className="space-y-2">
            {msg ? <Notice tone="neutral">{t("promoteNotConnected")}</Notice> : products.map((p) => (
              <Button key={p.code} variant="secondary" className="w-full justify-start" disabled={pending} onClick={() => start(async () => { const r = await requestPromotion(id, p.code); setMsg(r.ok ? "ok" : r.error); })}>{p.label}</Button>
            ))}
          </div>
        </Dialog>
      ) : null}
      {status !== "archived" ? <Button size="sm" variant="ghost" disabled={pending} onClick={() => start(async () => { await setListingStatus(id, "archived"); router.refresh(); })}>{t("archive")}</Button>
        : <Button size="sm" variant="ghost" disabled={pending} onClick={() => start(async () => { await setListingStatus(id, "draft"); router.refresh(); })}>{t("restore")}</Button>}
    </div>
  );
}
