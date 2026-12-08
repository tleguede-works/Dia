import type { Tables } from "@/lib/supabase/types";

// Statuts d'une demande et d'une visite (F.2, F.3), en un seul endroit pour ne pas répéter de
// chaînes dans les écrans et les actions.
type InquiryStatus = Tables<"inquiry">["status"];
type VisitStatus = Tables<"visit">["status"];

export const INQUIRY_STATUSES = [
  "new",
  "qualified",
  "converted",
  "refused",
  "closed",
] as const satisfies readonly InquiryStatus[];

/** Une demande terminée n'accepte plus de décision ni de conversion (F.2). */
export const INQUIRY_TERMINAL_STATUSES: ReadonlySet<InquiryStatus> = new Set([
  "refused",
  "closed",
  "converted",
]);

/** Une demande convertible en visite (F.2). */
export const INQUIRY_CONVERTIBLE_STATUSES: ReadonlySet<InquiryStatus> = new Set([
  "new",
  "qualified",
]);

/** Une visite modifiable ou dont on peut saisir le résultat (F.3). */
export const VISIT_ACTIVE_STATUSES: ReadonlySet<VisitStatus> = new Set(["assigned", "to_reassign"]);

/** Une visite terminée n'accepte plus d'annulation ni de changement de date (F.3). */
export const VISIT_TERMINAL_STATUSES: ReadonlySet<VisitStatus> = new Set([
  "done",
  "no_show",
  "cancelled",
]);
