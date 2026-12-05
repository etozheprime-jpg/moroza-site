import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/i18n/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/lt/lt/login/", "/lt/ru/login/", "/lt/en/login/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
