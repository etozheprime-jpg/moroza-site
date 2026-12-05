import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { LogoMark } from "@/components/Logo";
import type { Lang } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";

type Params = Promise<{ country: string; lang: Lang }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country, lang } = await params;
  const t = getDict(lang);
  return { ...pageMeta({ country, lang, path: "/login/", title: `${t.meta.loginTitle} | MOROZA`, description: t.login.subtitle }), robots: { index: false } };
}

export default async function LoginPage({ params }: { params: Params }) {
  const { lang } = await params;
  const t = getDict(lang);
  return (
    <div className="mx-auto max-w-[440px] px-4 pt-14">
      <LogoMark className="h-11 w-11" />
      <h1 className="mt-5 text-[28px] font-semibold text-ink">{t.login.title}</h1>
      <p className="mt-2 text-[15px] text-muted">{t.login.subtitle}</p>
      <div className="mt-8 rounded-[14px] border border-line bg-surface p-5 sm:p-6">
        <Suspense><LoginForm t={t} /></Suspense>
      </div>
    </div>
  );
}
