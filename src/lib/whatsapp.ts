// Lien WhatsApp : construit ici seulement ; DIA n'envoie aucun message, le membre l'envoie lui-même.
const WHATSAPP_BASE_URL = "https://wa.me/";

/** `https://wa.me/<E.164 sans +>?text=<urlencodé>` ; le texte est facultatif. */
export function whatsappUrl(e164: string, text?: string): string {
  const digits = e164.replace(/^\+/, "");
  if (!/^[1-9][0-9]{7,14}$/.test(digits)) {
    throw new RangeError("Un lien WhatsApp demande un numéro E.164.");
  }
  const base = `${WHATSAPP_BASE_URL}${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
