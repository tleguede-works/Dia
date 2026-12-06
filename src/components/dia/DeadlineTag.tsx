import { fr } from "@/i18n/fr";
import { StatusPill, type StatusTone } from "./StatusPill";

export type DeadlineTagProps = {
  /** Jours restants ; négatif quand l'échéance est dépassée. */
  days: number;
};

// Au plus 3 jours avant l'échéance : ton attention (design/components/DeadlineTag).
export const DEADLINE_ATTENTION_DAYS = 3;

export function deadlineLabel(days: number): string {
  if (days < 0) return fr.deadline.late(-days);
  if (days === 0) return fr.deadline.today;
  if (days === 1) return fr.deadline.tomorrow;
  return fr.deadline.inDays(days);
}

export function deadlineTone(days: number): StatusTone {
  if (days <= 0) return "negative";
  if (days <= DEADLINE_ATTENTION_DAYS) return "attention";
  return "neutral";
}

/** Le texte dit l'urgence ; le ton ne fait que l'appuyer. */
export function DeadlineTag({ days }: DeadlineTagProps) {
  return <StatusPill tone={deadlineTone(days)}>{deadlineLabel(days)}</StatusPill>;
}
