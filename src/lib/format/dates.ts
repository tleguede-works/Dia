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

/** Jour et mois abrégé d'une case d'agenda : « 17 » et « déc. ». */
export function formatDayMonth(
  input: DateInput,
  zone: string = DEFAULT_TIMEZONE,
): { day: string; month: string } {
  const date = inZone(input, zone);
  return { day: date.format("D"), month: date.format("MMM") };
}

/** Date calendaire « aujourd'hui » dans un fuseau, au format `YYYY-MM-DD` (champ jour de P-10, H.6). */
export function todayIn(zone: string = DEFAULT_TIMEZONE, now: DateInput = Date.now()): string {
  return dayjs(now).tz(zone).format("YYYY-MM-DD");
}

/** Jour calendaire `AAAA-MM-JJ` décalé de `days` jours (limite de J+30 des demandes de visite, PUB-07). */
export function addDays(day: string, days: number): string {
  return dayjs(day).add(days, "day").format("YYYY-MM-DD");
}

/** Jour et heure locaux d'une agence (`AAAA-MM-JJ`, `HH:mm`) en ISO UTC (B-26, F.3). */
export function localDateTimeToIso(
  day: string,
  time: string,
  zone: string = DEFAULT_TIMEZONE,
): string {
  return dayjs.tz(`${day}T${time}`, zone).toISOString();
}

/** Valeur d'un champ `<input type="date">` pour un instant donné, dans le fuseau de l'agence. */
export function dateInputIn(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format("YYYY-MM-DD");
}

/** Valeur d'un champ `<input type="time">` pour un instant donné, dans le fuseau de l'agence. */
export function timeInputIn(input: DateInput, zone: string = DEFAULT_TIMEZONE): string {
  return inZone(input, zone).format("HH:mm");
}
