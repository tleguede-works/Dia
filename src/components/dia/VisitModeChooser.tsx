"use client";

import { fr } from "@/i18n/fr";
import { ReasonChooser } from "./ReasonChooser";

export type VisitMode = "contact" | "free" | "paid";

export type VisitModeChooserProps = {
  value?: VisitMode;
  onChange?: (mode: VisitMode) => void;
  /** Modes indisponibles, marqués « Bientôt » (la visite payante arrive avec la v1). */
  disabled?: readonly VisitMode[];
  legend: string;
};

const MODES: readonly VisitMode[] = ["contact", "free", "paid"];

/** Ce que fait le bouton « visite » du site public : un groupe radio de trois cartes. */
export function VisitModeChooser({
  value,
  onChange,
  disabled = ["paid"],
  legend,
}: VisitModeChooserProps) {
  return (
    <ReasonChooser
      legend={legend}
      name="visit-mode"
      defaultValue={value}
      onChange={(next) => onChange?.(next as VisitMode)}
      options={MODES.map((mode) => {
        const off = disabled.includes(mode);
        return {
          value: mode,
          label: off
            ? `${fr.visitMode[mode].title} (${fr.visitMode.soon})`
            : fr.visitMode[mode].title,
          hint: fr.visitMode[mode].text,
          disabled: off,
        };
      })}
    />
  );
}
