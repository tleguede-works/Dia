"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Button } from "./Button";

export type FormActionsProps = {
  /** Un seul bouton principal, nommé par son effet (« Publier »), jamais « Valider ». */
  primaryLabel: string;
  secondaryLabel?: string;
  /** Suppression discrète (bouton fantôme) ; la confirmation est demandée par l'appelant. */
  destructiveLabel?: string;
  note?: string;
  dirty?: boolean;
  loading?: boolean;
  /** Collante en bas par défaut : reste visible pendant le défilement. */
  sticky?: boolean;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onDestructive?: () => void;
};

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(3),
  padding: `${theme.spacing(3)} 0`,
  background: v("surface-100"),
  borderTop: `1px solid ${v("line")}`,
  "&[data-sticky='true']": { position: "sticky", bottom: 0, zIndex: v("z-nav") },
  "& .note": { ...theme.typography.bodySm, color: v("ink-muted"), flex: 1, minWidth: 0 },
  "& .buttons": { display: "flex", gap: theme.spacing(3), marginLeft: "auto" },
  // Sous 640 px, les boutons passent en pleine largeur.
  "@media (max-width: 639.95px)": {
    "& .buttons": { width: "100%", flexDirection: "column-reverse" },
    "& .buttons button": { width: "100%" },
  },
}));

export function FormActions({
  primaryLabel,
  secondaryLabel,
  destructiveLabel,
  note,
  dirty = false,
  loading = false,
  sticky = true,
  onPrimary,
  onSecondary,
  onDestructive,
}: FormActionsProps) {
  return (
    <Root data-sticky={sticky}>
      {destructiveLabel && (
        <Button variant="ghost" size="sm" onClick={onDestructive}>
          {destructiveLabel}
        </Button>
      )}
      <span className="note" role="status">
        {loading ? fr.form.saving : dirty ? fr.form.dirty : note}
      </span>
      <div className="buttons">
        {secondaryLabel && (
          <Button variant="secondary" onClick={onSecondary}>
            {secondaryLabel}
          </Button>
        )}
        <Button loading={loading} onClick={onPrimary}>
          {primaryLabel}
        </Button>
      </div>
    </Root>
  );
}
