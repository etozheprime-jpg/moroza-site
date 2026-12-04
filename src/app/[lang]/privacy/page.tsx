import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { TextPage } from "@/components/TextPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang).privacy;
  return pageMeta(lang, "/privacy", t.title, t.desc);
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang).privacy;
  return <TextPage lang={lang} path="/privacy" title={t.title} body={t.body} />;
}
