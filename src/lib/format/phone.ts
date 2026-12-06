import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

// Le MVP est mono-pays (Togo) : +228 est présélectionné, un autre indicatif saisi reste accepté (H.10).
export const DEFAULT_PHONE_COUNTRY: CountryCode = "TG";

/** Normalise une saisie en E.164 (« +22890000000 »), ou `null` si le numéro n'est pas valide. */
export function normalizePhone(input: string): string | null {
  const parsed = parsePhoneNumberFromString(input.trim(), {
    defaultCountry: DEFAULT_PHONE_COUNTRY,
    extract: false,
  });
  return parsed?.isValid() ? parsed.number : null;
}

/** « +228 90 00 00 00 » depuis un numéro E.164 ; renvoie la valeur reçue si elle n'est pas lisible. */
export function formatPhone(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164);
  return parsed?.isValid() ? parsed.formatInternational() : e164;
}
