import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

/** Jeton que le widget simulé des tests de bout en bout renvoie (source `mock` seulement). */
export const MOCK_TURNSTILE_TOKEN = "mock-turnstile-token";

/** Vérifie le jeton Turnstile côté serveur, avant tout appel à `public_api.submit_inquiry` (PUB-14). */
export async function verifyTurnstile(token: string): Promise<boolean> {
  // Données fictives (`DIA_DATA_SOURCE=mock`, refusé en production) : le jeton simulé évite un appel
  // réseau à Cloudflare dans les tests ; avec la vraie source, seul Cloudflare tranche.
  if (process.env.DIA_DATA_SOURCE !== "supabase" && token === MOCK_TURNSTILE_TOKEN) return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: unknown = await response.json();
    return typeof body === "object" && body !== null && "success" in body && body.success === true;
  } catch {
    // Réseau coupé ou délai dépassé : le jeton n'est pas vérifié, donc refusé. Le visiteur voit
    // « Confirmez que vous n'êtes pas un robot » et réessaie ; rien n'est créé.
    return false;
  }
}
