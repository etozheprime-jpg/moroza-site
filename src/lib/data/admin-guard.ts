import "server-only";
import { getTranslations } from "next-intl/server";
import { canAccessAdmin, getSession } from "./session";

/** Returns the session if the admin role may open the section, else null (page shows "no access"). RLS enforces it again in the DB. */
export async function adminGuard(section: Parameters<typeof canAccessAdmin>[1]) {
  const s = await getSession();
  if (!s || !canAccessAdmin(s.adminRole, section)) return { s: null, denied: (await getTranslations("admin"))("noAccess") };
  return { s, denied: null };
}
