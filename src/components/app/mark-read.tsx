"use client";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { markNotificationsRead } from "@/app/actions/account";
import { Button } from "@/components/ui/button";

export function MarkAllRead() {
  const t = useTranslations("app");
  const [pending, start] = useTransition();
  return <Button variant="secondary" size="sm" disabled={pending} onClick={() => start(async () => { await markNotificationsRead(); })}>{t("markAllRead")}</Button>;
}
