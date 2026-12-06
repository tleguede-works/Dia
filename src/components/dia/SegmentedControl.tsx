"use client";

import { useState } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon, type IconName } from "./Icon";

export type SegmentItem = { id: string; label: string; icon?: IconName };

export type SegmentedControlProps = {
  items: readonly SegmentItem[];
  value?: string;
  onChange?: (id: string) => void;
  label: string;
};

const Root = styled("div")(({ theme }) => ({
  display: "inline-flex",
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  borderRadius: v("radius-pill"),
  background: v("surface-200"),
}));

const Segment = styled("button")(({ theme }) => ({
  ...theme.typography.label,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(2),
  minHeight: TOUCH_TARGET_PX - 8,
  padding: `0 ${theme.spacing(4)}`,
  border: 0,
  borderRadius: v("radius-pill"),
  background: "transparent",
  color: v("ink-muted"),
  cursor: "pointer",
  "&[aria-checked='true']": {
    background: v("surface-raised"),
    color: v("ink"),
    boxShadow: v("shadow-1"),
    fontWeight: 700,
  },
}));

export function SegmentedControl({ items, value, onChange, label }: SegmentedControlProps) {
  const [inner, setInner] = useState(items[0]?.id);
  const current = value ?? inner;
  return (
    <Root role="radiogroup" aria-label={label}>
      {items.map((item) => (
        <Segment
          key={item.id}
          type="button"
          role="radio"
          aria-checked={item.id === current}
          onClick={() => {
            setInner(item.id);
            onChange?.(item.id);
          }}
        >
          {item.icon && <Icon name={item.icon} size={18} />}
          {item.label}
        </Segment>
      ))}
    </Root>
  );
}
