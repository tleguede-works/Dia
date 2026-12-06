"use client";

import { useId, useState, type ReactNode } from "react";
import MuiMenu from "@mui/material/Menu";
import MuiMenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";

export type MenuEntry = {
  label: string;
  icon?: IconName;
  /** Action destructive : en dernier, séparée, avec icône et texte. */
  danger?: boolean;
  /** Filet au-dessus de l'entrée. */
  divider?: boolean;
  onSelect: () => void;
};

export type MenuProps = {
  items: readonly MenuEntry[];
  /** Nom accessible du déclencheur par défaut. */
  label?: string;
  /** Remplace le bouton « plus » par défaut ; reçoit `open`. */
  trigger?: (open: (event: React.MouseEvent<HTMLElement>) => void) => ReactNode;
  align?: "left" | "right";
};

const Item = styled(MuiMenuItem)(({ theme }) => ({
  ...theme.typography.body,
  gap: theme.spacing(3),
  minHeight: TOUCH_TARGET_PX,
  "&[data-danger='true']": { color: v("negative") },
}));

export function Menu({ items, label = fr.menu.open, trigger, align = "right" }: MenuProps) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = (event: React.MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);
  const close = () => setAnchor(null);
  return (
    <>
      {trigger ? (
        trigger(open)
      ) : (
        <IconButton icon="more" label={label} aria-haspopup="menu" onClick={open} />
      )}
      <MuiMenu
        id={id}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: align }}
        transformOrigin={{ vertical: "top", horizontal: align }}
      >
        {items.flatMap((item) => [
          item.divider ? <Divider key={`${item.label}-sep`} component="li" /> : null,
          <Item
            key={item.label}
            data-danger={item.danger ?? false}
            onClick={() => {
              close();
              item.onSelect();
            }}
          >
            {item.icon && <Icon name={item.icon} size={18} />}
            {item.label}
          </Item>,
        ])}
      </MuiMenu>
    </>
  );
}
