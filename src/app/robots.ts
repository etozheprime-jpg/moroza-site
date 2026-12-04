import type { MetadataRoute } from "next";
import { ALLOW_INDEX, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ALLOW_INDEX ? [{ userAgent: "*", allow: "/", disallow: ["/*/dashboard", "/*/apply/"] }] : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
