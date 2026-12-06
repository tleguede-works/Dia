"use client";

import { useId, useState } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";

export type SwitchProps = {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
};

const Root = styled("div")(({ theme }) => ({
  ...theme.typography.body,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: theme.spacing(4),
  minHeight: TOUCH_TARGET_PX,
}));

// 52 × 44 px : la zone tactile atteint 44 px ; le rail visible fait 52 × 32 (design/components/Switch).
const Track = styled("button")({
  position: "relative",
  flex: "none",
  width: 52,
  height: TOUCH_TARGET_PX,
  padding: 0,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 6,
    left: 0,
    width: 52,
    height: 32,
    borderRadius: v("radius-pill"),
    background: v("line-strong"),
    transition: `background-color ${v("duration-base")} ${v("ease-out")}`,
  },
  "&::after": {
    content: '""',
    position: "absolute",
    top: 9,
    left: 3,
    width: 26,
    height: 26,
    borderRadius: "50%",
    background: v("surface-raised"),
    boxShadow: v("shadow-1"),
    transition: `transform ${v("duration-base")} ${v("ease-spring")}`,
  },
  "&[aria-checked='true']::before": { background: v("brand") },
  "&[aria-checked='true']::after": { transform: "translateX(20px)" },
  "&:disabled": { opacity: 0.45, cursor: "not-allowed" },
});

/** Réglage appliqué tout de suite ; un réglage qui demande « Enregistrer » prend une case à cocher. */
export function Switch({
  label,
  checked,
  defaultChecked = false,
  disabled,
  onChange,
}: SwitchProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const toggle = () => {
    setInner(!on);
    onChange?.(!on);
  };
  return (
    <Root>
      <span id={id}>{label}</span>
      <Track
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        disabled={disabled}
        onClick={toggle}
      />
    </Root>
  );
}
