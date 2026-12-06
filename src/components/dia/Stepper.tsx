"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Icon } from "./Icon";

export type StepperProps = { steps: readonly string[]; current: number };

const Root = styled("ol")(({ theme }) => ({
  ...theme.typography.bodySm,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& li": { display: "flex", alignItems: "center", gap: theme.spacing(2), color: v("ink-muted") },
  // Seul le libellé de l'étape en cours reste visible sous 640 px.
  [theme.breakpoints.down("sm")]: { "& li:not([aria-current='step']) .label": { display: "none" } },
  "& li[aria-current='step']": { color: v("ink"), fontWeight: 700 },
  "& .dot": {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: "50%",
    border: `1.5px solid ${v("line-strong")}`,
    background: v("surface-raised"),
  },
  "& li[data-state='done'] .dot": {
    background: v("brand"),
    borderColor: v("brand"),
    color: v("on-brand"),
  },
  "& li[aria-current='step'] .dot": { borderColor: v("brand"), color: v("brand") },
}));

export function Stepper({ steps, current }: StepperProps) {
  return (
    <Root aria-label={fr.stepper.label}>
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li
            key={step}
            data-state={state}
            aria-current={state === "current" ? "step" : undefined}
            aria-label={`${fr.stepper.step(index + 1, steps.length)} : ${step}`}
          >
            <span className="dot" aria-hidden="true">
              {state === "done" ? <Icon name="check" size={14} strokeWidth={2.5} /> : index + 1}
            </span>
            <span className="label">{step}</span>
          </li>
        );
      })}
    </Root>
  );
}
