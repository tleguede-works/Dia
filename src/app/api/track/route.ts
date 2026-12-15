import { headers } from "next/headers";
import { z } from "zod";
import { clientIp, hashIp } from "@/server/ip-hash";
import { getAgencyByHost, getProperty, publicApi } from "@/server/public";

const bodySchema = z.object({
  reference: z.string().min(1).max(40),
  kind: z.enum(["view", "whatsapp_click"]),
});

/** Un compteur journalier ne casse jamais l'affichage : réponse vide, échec silencieux (ADR-22). */
const noContent = () => new Response(null, { status: 204 });

/**
 * Suivi des vues et des clics WhatsApp (PUB-09, TRA-07) : appelé par le navigateur après le rendu.
 * Aucun cookie ni identifiant de session : seule l'IP hachée avec IP_HASH_SALT est transmise.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return noContent();
    const requestHeaders = await headers();
    const agency = await getAgencyByHost(requestHeaders.get("host") ?? "");
    if (!agency) return noContent();
    const property = await getProperty(agency.id, parsed.data.reference);
    if (!property) return noContent();
    const salt = process.env.IP_HASH_SALT ?? "";
    const ipHash = hashIp(clientIp(requestHeaders.get("x-forwarded-for")), salt);
    await publicApi.track(agency.id, property.id, parsed.data.kind, ipHash);
  } catch {
    // Un compteur ne doit jamais renvoyer d'erreur au visiteur ni journaliser de donnée sensible.
  }
  return noContent();
}
