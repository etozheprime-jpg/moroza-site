import { ImageResponse } from "next/og";
import { getDict, hasLocale, locales } from "@/lib/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "MOROZA";
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default async function Og({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(hasLocale(lang) ? lang : "lt");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#fff", background: "radial-gradient(circle at 85% 20%, #2f5bff 0%, #14254f 35%, #0b0c0f 75%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 800 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,#5b8cff,#1638c9)" }} />
          MOROZA
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.1, maxWidth: 980 }}>{t.home.title}</div>
        <div style={{ display: "flex", fontSize: 28, color: "#b8c4dd" }}>moroza.lt · LT · RU · EN</div>
      </div>
    ),
    size,
  );
}
