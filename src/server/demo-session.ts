import "server-only";
import { cookies } from "next/headers";
import { ROLE_KEYS, type RoleKey } from "@/lib/permissions";

// Session fictive du back-office (E6) : un cookie porte le rôle de démonstration. Elle disparaît avec
// la vraie authentification (E7) ; le cookie n'existe qu'avec la source `mock`.
export const DEMO_ROLE_COOKIE = "dia_demo_role";

export async function readDemoRole(): Promise<RoleKey | null> {
  const value = (await cookies()).get(DEMO_ROLE_COOKIE)?.value;
  return ROLE_KEYS.find((role) => role === value) ?? null;
}

export async function writeDemoRole(role: RoleKey | null): Promise<void> {
  const jar = await cookies();
  if (role) jar.set(DEMO_ROLE_COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/" });
  else jar.delete(DEMO_ROLE_COOKIE);
}
