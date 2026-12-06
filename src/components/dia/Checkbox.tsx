"use client";

import type { InputHTMLAttributes } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon } from "./Icon";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };

const Root = styled("label")(({ theme }) => ({
  ...theme.typography.body,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2.5),
  minHeight: TOUCH_TARGET_PX,
  cursor: "pointer",
  "& input": { position: "absolute", opacity: 0, pointerEvents: "none" },
  "& .box": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 24,
    height: 24,
    borderRadius: v("radius-xs"),
    border: `1.5px solid ${v("line-strong")}`,
    background: v("surface-raised"),
    transition: `background-color ${v("duration-fast")} ${v("ease-out")}`,
  },
  "& .box svg": { opacity: 0 },
  "& input:checked + .box": {
    background: v("brand"),
    borderColor: v("brand"),
    color: v("on-brand"),
  },
  "& input:checked + .box svg": { opacity: 1 },
  "& input:focus-visible + .box": { outline: `3px solid ${v("focus")}`, outlineOffset: 2 },
  "& input:disabled + .box": { opacity: 0.45 },
}));

export function Checkbox({ label, ...rest }: CheckboxProps) {
  return (
    <Root>
      <input type="checkbox" {...rest} />
      <span className="box">
        <Icon name="check" size={16} strokeWidth={2.5} />
      </span>
      {label}
    </Root>
  );
}
