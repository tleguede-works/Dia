import dayjs from "dayjs";
import "dayjs/locale/fr";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

// Fuseau par défaut ; le fuseau d'une agence vient de `agency_settings.timezone`, jamais du navigateur.
export const DEFAULT_TIMEZONE = "Africa/Lome";

const DATE_FORMAT = "DD/MM/YYYY";
const LONG_DATE_FORMAT = "dddd D MMMM YYYY";
const TIME_FORMAT = "H [h] mm";
const FORM_DATE_FORMAT = "YYYY-MM-DD";
const FORM_TIME_FORMAT = "HH:mm";

export type DateInput = string | number | Date;

function inZone(input: DateInput, zone: string) {
  return dayjs(input).tz(zone).locale("fr");
}

/** « 05/12/2026 » */
export function formatDate(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format(DATE_FORMAT);
}

/** « vendredi 5 décembre 2026 » */
export function formatDateLong(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format(LONG_DATE_FORMAT);
}

/** « 14 h 30 » */
export function formatTime(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format(TIME_FORMAT);
}

/** Valeur d'un champ date (AAAA-MM-JJ) dans le fuseau de l'agence. */
export function formDate(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format(FORM_DATE_FORMAT);
}

/** Valeur d'un champ heure (HH:mm) dans le fuseau de l'agence. */
export function formTime(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format(FORM_TIME_FORMAT);
}

/** Date calendaire « aujourd'hui » dans un fuseau, au format `YYYY-MM-DD` (champ jour de P-10, H.6). */
export function todayIn(zone: string = DEFAULT_TIMEZONE, now: DateInput = Date.now()): string {
  return dayjs(now).tz(zone).format("YYYY-MM-DD");
}

/** Jour calendaire `AAAA-MM-JJ` décalé de `days` jours (limite de J+30 des demandes de visite, PUB-07). */
export function addDays(day: string, days: number): string {
  return dayjs(day).add(days, "day").format("YYYY-MM-DD");
}
