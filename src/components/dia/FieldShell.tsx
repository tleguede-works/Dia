import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon } from "./Icon";

export type FieldShellProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

/** Identifiants des messages d'un champ, pour `aria-describedby` (accessibility.md §When Writing). */
export function fieldMessageId(id: string): string {
  return `${id}-msg`;
}

export function describedBy(id: string, hasMessage: boolean): string | undefined {
  return hasMessage ? fieldMessageId(id) : undefined;
}

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.5),
}));

const Label = styled("label")(({ theme }) => ({ ...theme.typography.label, color: v("ink") }));

const Hint = styled("div")(({ theme }) => ({ ...theme.typography.bodySm, color: v("ink-muted") }));

const Err = styled("div")(({ theme }) => ({
  ...theme.typography.bodySm,
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  color: v("negative"),
}));

/** Libellé visible au-dessus, puis le champ, puis l'erreur (avec icône) ou l'aide. */
export function FieldShell({ id, label, hint, error, children }: FieldShellProps) {
  return (
    <Root>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <Err id={fieldMessageId(id)} role="alert">
          <Icon name="alert" size={16} />
          {error}
        </Err>
      ) : (
        hint && <Hint id={fieldMessageId(id)}>{hint}</Hint>
      )}
    </Root>
  );
}

/** Cadre commun des champs : 48 px, bordure `line-strong`, anneau de focus du thème. */
export const Control = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  minHeight: 48,
  padding: `0 ${theme.spacing(4)}`,
  borderRadius: v("radius-md"),
  border: `1px solid ${v("line-strong")}`,
  background: v("surface-raised"),
  color: v("ink"),
  "&:focus-within": { borderColor: v("brand") },
  "&[data-error='true']": { borderColor: v("negative") },
  "& input, & select, & textarea": {
    ...theme.typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: 46,
    border: 0,
    outline: 0,
    background: "transparent",
    color: "inherit",
  },
  "& input[type='search']::-webkit-search-cancel-button": { display: "none" },
  "& textarea": { padding: `${theme.spacing(3)} 0`, resize: "vertical" },
  // Le champ prend l'anneau de focus du thème sur son cadre (l'entrée interne n'a pas d'anneau propre).
  "&:has(:focus-visible)": {
    outline: `3px solid ${v("focus")}`,
    outlineOffset: 2,
  },
}));

export const Affix = styled("span")(({ theme }) => ({
  ...theme.typography.body,
  color: v("ink-muted"),
  flex: "none",
}));
