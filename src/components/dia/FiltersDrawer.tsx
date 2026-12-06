"use client";

import type { ReactNode } from "react";
import { fr } from "@/i18n/fr";
import { Button } from "./Button";
import { Sheet, type SheetVariant } from "./Sheet";

export type FiltersDrawerProps = {
  open: boolean;
  /** `drawer` à droite sur ordinateur, `sheet` en bas sur mobile. */
  variant?: Extract<SheetVariant, "sheet" | "drawer">;
  /** Nombre de résultats en direct : le bouton principal l'affiche. */
  count: number;
  /** Les champs de filtre (type, chambres, caractéristiques, budget) viennent du module catalog. */
  children?: ReactNode;
  onApply: () => void;
  onClear: () => void;
  onClose: () => void;
};

export function FiltersDrawer({
  open,
  variant = "sheet",
  count,
  children,
  onApply,
  onClear,
  onClose,
}: FiltersDrawerProps) {
  return (
    <Sheet
      open={open}
      variant={variant}
      title={fr.filters.title}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClear}>
            {fr.filters.clear}
          </Button>
          <Button onClick={onApply}>{fr.filters.apply(count)}</Button>
        </>
      }
    >
      {children}
    </Sheet>
  );
}
