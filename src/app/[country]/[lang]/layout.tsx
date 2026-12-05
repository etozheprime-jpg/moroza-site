import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { themeInitScript } from "@/components/ThemeToggle";
import { asset, isCountry, isLang, SITE_URL, staticLocaleParams } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/dictionaries";

export const dynamicParams = false;
export const generateStaticParams = staticLocaleParams;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F8FB" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0F1A" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  icons: { icon: asset("/icons/favicon.svg"), apple: asset("/icons/apple-touch-icon.png") },
  manifest: asset("/manifest.webmanifest"),
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ country: string; lang: string }>;
}) {
  const { country, lang } = await params;
  if (!isCountry(country) || !isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[8px] focus:bg-surface focus:px-3 focus:py-2">
          Skip to content
        </a>
        <Header country={country} lang={lang} t={t} />
        <main id="main">{children}</main>
        <Footer country={country} lang={lang} t={t} />
      </body>
    </html>
  );
}
