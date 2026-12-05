import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getPathname } from "@/i18n/navigation";
import { locales, type AppPathname } from "@/i18n/routing";
import { SITE_URL, SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";
import { listingSlug } from "@/lib/domain/slug";

export const revalidate = 3600;

const STATIC: AppPathname[] = ["/", "/cars", "/rent", "/rent-to-own", "/buy", "/fleets", "/how-it-works", "/business", "/pricing", "/about", "/contact", "/guides/real-cost-of-car-rent", "/legal/terms", "/legal/privacy"];

function entry(href: Parameters<typeof getPathname>[0]["href"], lastModified?: string, priority = 0.6): MetadataRoute.Sitemap[number] {
  const url = (l: (typeof locales)[number]) => SITE_URL + getPathname({ locale: l, href });
  return { url: url("en"), lastModified, priority, alternates: { languages: Object.fromEntries(locales.map((l) => [l, url(l)])) } };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const out = STATIC.map((p) => entry(p as never, undefined, p === "/" ? 1 : 0.7));
  if (!isSupabaseConfigured) return out;
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  // demo data is never submitted to search engines
  const [{ data: listings }, { data: orgs }] = await Promise.all([
    db.from("public_listings").select("id, title, published_at").eq("is_demo", false).limit(5000),
    db.from("organizations").select("slug, created_at").eq("is_demo", false).neq("status", "suspended").limit(2000),
  ]);
  for (const l of listings ?? []) out.push(entry({ pathname: "/cars/[slug]", params: { slug: listingSlug({ id: l.id!, title: l.title! }) } }, l.published_at ?? undefined, 0.8));
  for (const o of orgs ?? []) out.push(entry({ pathname: "/fleets/[slug]", params: { slug: o.slug } }, o.created_at, 0.5));
  return out;
}
