"use client";

import { useEffect, type ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon } from "./Icon";

export type ToastTone = "neutral" | "positive" | "negative";

export type ToastProps = {
  tone?: ToastTone;
  children: ReactNode;
  /** Appelé après `duration` ms : le conteneur retire alors le toast. */
  onDismiss?: () => void;
  duration?: number;
};

export const TOAST_DURATION_MS = 4000;

const Root = styled("div")(({ theme }) => ({
  ...theme.typography.label,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(2.5),
  padding: `${theme.spacing(3)} ${theme.spacing(4.5)}`,
  borderRadius: v("radius-pill"),
  background: v("ink"),
  color: v("surface-100"),
  boxShadow: v("shadow-3"),
  zIndex: v("z-toast"),
}));

/** Confirmation brève. Une erreur qui demande une action s'écrit dans la page, pas dans un toast. */
export function Toast({
  tone = "neutral",
  children,
  onDismiss,
  duration = TOAST_DURATION_MS,
}: ToastProps) {
  useEffect(() => {
    if (!onDismiss) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [onDismiss, duration]);
  return (
    <Root role="status" data-tone={tone}>
      {tone !== "neutral" && <Icon name={tone === "positive" ? "check" : "alert"} size={20} />}
      {children}
    </Root>
  );
}
