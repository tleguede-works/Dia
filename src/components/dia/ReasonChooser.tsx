"use client";

import { useId, useState } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon } from "./Icon";

export type ReasonOption = { value: string; label: string; hint?: string; disabled?: boolean };

export type ReasonChooserProps = {
  legend: string;
  options: readonly ReasonOption[];
  name?: string;
  defaultValue?: string;
  /** Identifiant du message d'erreur relié au groupe (accessibility.md §When Writing). */
  describedBy?: string;
  onChange?: (value: string) => void;
};

const Root = styled("fieldset")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  margin: 0,
  padding: 0,
  border: 0,
  "& legend": { ...theme.typography.label, padding: 0, marginBottom: theme.spacing(3) },
}));

const Choice = styled("label")(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: theme.spacing(3),
  minHeight: TOUCH_TARGET_PX,
  padding: theme.spacing(4),
  borderRadius: v("radius-lg"),
  border: `1px solid ${v("line-strong")}`,
  background: v("surface-raised"),
  cursor: "pointer",
  "& input": { position: "absolute", opacity: 0, pointerEvents: "none" },
  "& .dot": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 24,
    height: 24,
    borderRadius: "50%",
    border: `1.5px solid ${v("line-strong")}`,
    color: v("on-brand"),
  },
  "& .dot svg": { opacity: 0 },
  "& .label": { ...theme.typography.label },
  "& .hint": { ...theme.typography.bodySm, display: "block", color: v("ink-muted") },
  // Le choix coché change le fond, la bordure et affiche une coche : jamais la couleur seule.
  "&:has(input:checked)": { background: v("brand-tint"), borderColor: v("brand") },
  "&:has(input:checked) .dot": { background: v("brand"), borderColor: v("brand") },
  "&:has(input:checked) .dot svg": { opacity: 1 },
  "&:has(input:disabled)": { opacity: 0.55, cursor: "not-allowed" },
  "&:has(input:focus-visible)": { outline: `3px solid ${v("focus")}`, outlineOffset: 2 },
}));

export function ReasonChooser({
  legend,
  options,
  name,
  defaultValue,
  describedBy,
  onChange,
}: ReasonChooserProps) {
  const generated = useId();
  const group = name ?? generated;
  const [value, setValue] = useState(defaultValue);
  return (
    <Root aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <Choice key={option.value}>
          <input
            type="radio"
            name={group}
            value={option.value}
            disabled={option.disabled}
            checked={value === option.value}
            onChange={() => {
              setValue(option.value);
              onChange?.(option.value);
            }}
          />
          <span className="dot">
            <Icon name="check" size={14} strokeWidth={2.5} />
          </span>
          <span>
            <span className="label">{option.label}</span>
            {option.hint && <span className="hint">{option.hint}</span>}
          </span>
        </Choice>
      ))}
    </Root>
  );
}
