import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { AuthCard } from "@/components/site/auth-card";
import { RegisterForm } from "@/components/site/auth-forms";
import { DemoLogins } from "@/components/site/demo-logins";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("registerTitle"), robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  void DemoLogins;
  return (
    <AuthCard title={t("registerTitle")} subtitle={t("registerSubtitle")} aside={<DemoLogins />}>
      <Suspense><RegisterForm /></Suspense>
    </AuthCard>
  );
}
