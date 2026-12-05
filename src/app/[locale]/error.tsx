"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("errors");
  return (
    <div className="grid min-h-[60dvh] place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">{t("errorTitle")}</h1>
        <p className="mt-2 text-muted">{t("generic")}</p>
        <Button className="mt-6" onClick={reset}>{t("tryAgain")}</Button>
      </div>
    </div>
  );
}
