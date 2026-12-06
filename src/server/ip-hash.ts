import "server-only";
import { createHash } from "node:crypto";

/** SHA-256 de l'IP salé avec `IP_HASH_SALT` : aucune IP n'est stockée en clair (security.md §Public Access). */
export function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** Première adresse de `x-forwarded-for` (le client), ou « inconnue » hors proxy. */
export function clientIp(forwardedFor: string | null): string {
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}
