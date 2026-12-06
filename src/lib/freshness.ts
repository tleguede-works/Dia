// Fraîcheur d'un bien (H.3) : périmé après 30 jours sans confirmation, masqué après 45.
export const STALE_AFTER_DAYS = 30;
export const HIDDEN_AFTER_DAYS = 45;
export const DAY_MS = 86_400_000;

export const daysSince = (iso: string | null, now: number = Date.now()): number | null =>
  iso === null ? null : Math.floor((now - Date.parse(iso)) / DAY_MS);

export const isStaleSince = (confirmedAt: string | null, now?: number): boolean => {
  const days = daysSince(confirmedAt, now);
  return days !== null && days > STALE_AFTER_DAYS;
};

export const isHiddenSince = (confirmedAt: string | null, now?: number): boolean => {
  const days = daysSince(confirmedAt, now);
  return days !== null && days > HIDDEN_AFTER_DAYS;
};
