"use client";

import type { ReactNode } from "react";
import Modal from "@mui/material/Modal";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { IconButton } from "./IconButton";
import { fr } from "@/i18n/fr";

export type SheetVariant = "sheet" | "drawer" | "modal";

export type SheetProps = {
  open: boolean;
  variant?: SheetVariant;
  title: string;
  /** Boutons du pied : action principale à droite, annulation à gauche. */
  footer?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
};

const Surface = styled("div")(({ theme }) => ({
  position: "fixed",
  display: "flex",
  flexDirection: "column",
  background: v("surface-raised"),
  color: v("ink"),
  outline: 0,
  "&[data-variant='sheet']": {
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "90dvh",
    borderRadius: `${v("radius-xl")} ${v("radius-xl")} 0 0`,
    boxShadow: v("shadow-sheet"),
  },
  "&[data-variant='drawer']": {
    top: 0,
    right: 0,
    bottom: 0,
    width: "min(440px, 100%)",
    borderRadius: `${v("radius-xl")} 0 0 ${v("radius-xl")}`,
    boxShadow: v("shadow-3"),
  },
  "&[data-variant='modal']": {
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: `min(480px, calc(100% - ${theme.spacing(8)}))`,
    maxHeight: "90dvh",
    borderRadius: v("radius-xl"),
    boxShadow: v("shadow-3"),
  },
}));

const Header = styled("header")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: theme.spacing(3),
  padding: `${theme.spacing(3)} ${theme.spacing(3)} ${theme.spacing(3)} ${theme.spacing(6)}`,
  borderBottom: `1px solid ${v("line")}`,
}));

const Title = styled("h2")(({ theme }) => ({ ...theme.typography.titleMd, margin: 0 }));

const Body = styled("div")(({ theme }) => ({
  flex: 1,
  overflowY: "auto",
  padding: theme.spacing(6),
}));

const Footer = styled("footer")(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  gap: theme.spacing(3),
  padding: theme.spacing(4),
  borderTop: `1px solid ${v("line")}`,
}));

/**
 * Surface superposée. MUI Modal piège le focus à l'ouverture, le rend au déclencheur à la fermeture
 * et ferme sur Échap ou clic sur le voile (accessibility.md §When Writing).
 */
export function Sheet({ open, variant = "sheet", title, footer, children, onClose }: SheetProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      slotProps={{ backdrop: { style: { background: v("scrim") } } }}
      style={{ zIndex: v("z-overlay") }}
    >
      <Surface
        data-variant={variant}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <Header>
          <Title>{title}</Title>
          <IconButton icon="x" label={fr.common.close} onClick={onClose} />
        </Header>
        <Body>{children}</Body>
        {footer && <Footer>{footer}</Footer>}
      </Surface>
    </Modal>
  );
}
