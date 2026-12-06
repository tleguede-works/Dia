// Type d'erreur normalisé : seul type d'erreur qui franchit la frontière des modules vers l'interface
// (errors-and-loading-states.md §The Normalized Error Type). Produit à un seul endroit par flux.

export type AppErrorKind =
  "validation" | "unauthorized" | "forbidden" | "notFound" | "rateLimited" | "conflict" | "unknown";

export type AppError = {
  kind: AppErrorKind;
  /** Champ fautif → message français tiré de src/i18n/fr.ts (seulement pour `validation`). */
  fields?: Record<string, string>;
};

export type Result<T> = { ok: true; data: T } | { ok: false; error: AppError };

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (error: AppError): Result<never> => ({ ok: false, error });
