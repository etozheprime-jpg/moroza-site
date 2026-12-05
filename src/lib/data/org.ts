import "server-only";
import { cookies } from "next/headers";
import type { Session } from "./session";

export const ORG_COOKIE = "moroza_org";

/** The organization the user is currently managing (cookie-selected, else the first membership). */
export async function getActiveOrg(session: Session | null) {
  if (!session?.memberships.length) return null;
  const wanted = (await cookies()).get(ORG_COOKIE)?.value;
  return session.memberships.find((m) => m.org_id === wanted) ?? session.memberships[0];
}

export const canManage = (role: string | undefined) => role === "owner" || role === "manager";
