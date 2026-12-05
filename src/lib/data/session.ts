import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/database.types";

export type AdminRole = Database["public"]["Enums"]["admin_role"];
export type MemberRole = Database["public"]["Enums"]["member_role"];
export type AppRole = Database["public"]["Enums"]["app_role"];

export type Membership = { org_id: string; role: MemberRole; org: { id: string; name: string; slug: string; status: string; plan_code: string; kind: string } };

export type Session = {
  userId: string;
  email: string;
  profile: Database["public"]["Tables"]["profiles"]["Row"];
  roles: AppRole[];
  adminRole: AdminRole | null;
  memberships: Membership[];
};

/** Current user with roles. Verified via getClaims (JWT signature), cached for the request. */
export const getSession = cache(async (): Promise<Session | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const userId = claims.sub;
  const [{ data: profile }, { data: roles }, { data: admin }, { data: members }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("admin_users").select("role").eq("user_id", userId).maybeSingle(),
    supabase.from("organization_members").select("org_id, role, org:organizations(id, name, slug, status, plan_code, kind)").eq("user_id", userId),
  ]);
  if (!profile) return null;
  return {
    userId,
    email: String(claims.email ?? ""),
    profile,
    roles: (roles ?? []).map((r) => r.role),
    adminRole: admin?.role ?? null,
    memberships: (members ?? []).filter((m) => m.org) as unknown as Membership[],
  };
});

const ADMIN_SECTIONS: Record<string, AdminRole[]> = {
  overview: ["admin", "moderator", "support", "finance_manager"],
  listings: ["admin", "moderator"],
  organizations: ["admin", "moderator"],
  users: ["admin", "support"],
  deals: ["admin", "support", "finance_manager"],
  finance: ["admin", "finance_manager"],
  plans: ["admin", "finance_manager"],
  reports: ["admin", "moderator", "support"],
  content: ["admin", "moderator"],
  audit: ["admin"],
};

export function canAccessAdmin(role: AdminRole | null, section: keyof typeof ADMIN_SECTIONS) {
  if (!role) return false;
  return role === "super_admin" || ADMIN_SECTIONS[section].includes(role);
}
export const adminSections = Object.keys(ADMIN_SECTIONS) as (keyof typeof ADMIN_SECTIONS)[];
