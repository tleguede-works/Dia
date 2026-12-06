import { fr } from "@/i18n/fr";

const CURRENCY_LABEL = "FCFA";
const AMOUNT_LOCALE = "fr-FR";
// Espace insécable entre le montant et « FCFA » : le montant ne se coupe jamais en fin de ligne.
const NO_BREAK_SPACE = " ";

const amountFormatter = new Intl.NumberFormat(AMOUNT_LOCALE, {
  maximumFractionDigits: 0,
  useGrouping: true,
});

export type PricePeriod = "month" | "year" | "once";

/** « 150 000 FCFA » : entiers, milliers séparés par une espace fine insécable (TRA-08, H.10). */
export function formatFcfa(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError("Un montant FCFA doit être un nombre fini.");
  }
  return `${amountFormatter.format(amount)}${NO_BREAK_SPACE}${CURRENCY_LABEL}`;
}

/** « 450 000 FCFA / mois » ; une vente (`once`) n'a pas de suffixe. */
export function formatPrice(amount: number, period: PricePeriod): string {
  const base = formatFcfa(amount);
  if (period === "month") return `${base} ${fr.price.perMonth}`;
  if (period === "year") return `${base} ${fr.price.perYear}`;
  return base;
}
