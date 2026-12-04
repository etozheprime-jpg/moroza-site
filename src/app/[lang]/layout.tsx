import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { getDict, hasLocale, locales } from "@/lib/i18n";
import { ALLOW_INDEX, SITE_NAME, SITE_URL, jsonLd, pageMeta } from "@/lib/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const font = Onest({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", variable: "--font" });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0f" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  return {
    ...pageMeta(lang, "", t.home.title, t.home.desc),
    metadataBase: new URL(SITE_URL),
    title: { default: `${t.home.title} | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
    applicationName: SITE_NAME,
    formatDetection: { telephone: false },
    ...(ALLOW_INDEX ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  const org = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon.svg`, email: "info@moroza.lt", areaServed: "LT" },
      { "@type": "WebSite", "@id": `${SITE_URL}/#web`, name: SITE_NAME, url: SITE_URL, inLanguage: ["lt", "ru", "en"], publisher: { "@id": `${SITE_URL}/#org` } },
    ],
  };
  return (
    <html lang={lang} className={font.variable}>
      <body>
        <a className="skip" href="#main">↓</a>
        <Header lang={lang} t={t} />
        <main id="main">{children}</main>
        <Footer lang={lang} t={t} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
      </body>
    </html>
  );
}
