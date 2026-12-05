export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
