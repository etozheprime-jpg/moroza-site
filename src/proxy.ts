import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/lib/i18n";

/** Redirect paths without a language prefix to /lt, /ru or /en based on Accept-Language. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const accept = req.headers.get("accept-language")?.toLowerCase() ?? "";
  const pick =
    accept
      .split(",")
      .map((p) => p.trim().slice(0, 2))
      .find((code) => (locales as readonly string[]).includes(code)) ?? defaultLocale;
  const url = req.nextUrl.clone();
  url.pathname = `/${pick}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/((?!_next|api|icon.svg|sitemap.xml|robots.txt|manifest.webmanifest|.*\\..*).*)"],
};
