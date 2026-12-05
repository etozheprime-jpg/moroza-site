"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ORG_COOKIE } from "@/lib/data/org";

export async function switchOrg(orgId: string) {
  if (!/^[0-9a-f-]{36}$/.test(orgId)) return;
  (await cookies()).set(ORG_COOKIE, orgId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/[locale]/app", "layout");
}
