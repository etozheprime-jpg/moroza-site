import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/*/app", "/*/admin", "/*/login", "/*/register", "/*/forgot-password", "/*/reset-password", "/*/compare"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
