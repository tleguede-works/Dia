"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { PASSWORD_RULES, type PasswordRuleKey } from "@/lib/password-rules";
import { v } from "@/theme/vars";
import { Control, FieldShell } from "./FieldShell";
import { describedBy } from "./field-ids";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

export type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "type"
> & {
  label?: string;
  showRules?: boolean;
  hint?: string;
  error?: string;
  value?: string;
  onChange?: (value: string) => void;
};

const RULE_LABELS: Record<PasswordRuleKey, string> = {
  minLength: fr.field.ruleMinLength,
  uppercase: fr.field.ruleUppercase,
  digit: fr.field.ruleDigit,
};

const Rules = styled("ul")(({ theme }) => ({
  ...theme.typography.bodySm,
  listStyle: "none",
  margin: `${theme.spacing(1)} 0 0`,
  padding: 0,
  display: "grid",
  gap: theme.spacing(1),
  "& li": { display: "flex", alignItems: "center", gap: theme.spacing(2), color: v("ink-muted") },
  // Une règle respectée porte une coche et un mot : la couleur n'est qu'un renfort.
  "& li[data-ok='true']": { color: v("positive"), fontWeight: 600 },
}));

export function PasswordField({
  label = fr.field.passwordLabel,
  showRules = false,
  hint,
  error,
  value,
  defaultValue,
  onChange,
  id,
  autoComplete = "current-password",
  ...rest
}: PasswordFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const [shown, setShown] = useState(false);
  const current = value ?? inner;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error}>
      <Control data-error={Boolean(error)}>
        <input
          id={fieldId}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          value={current}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, Boolean(error || hint))}
          onChange={(event) => {
            setInner(event.target.value);
            onChange?.(event.target.value);
          }}
          {...rest}
        />
        <IconButton
          icon={shown ? "eye-off" : "eye"}
          label={shown ? fr.field.hidePassword : fr.field.showPassword}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
        />
      </Control>
      {showRules && (
        <Rules aria-label={fr.field.passwordRules}>
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(current);
            return (
              <li key={rule.key} data-ok={ok}>
                <Icon name={ok ? "check" : "dot"} size={14} strokeWidth={2.25} />
                {RULE_LABELS[rule.key]}
              </li>
            );
          })}
        </Rules>
      )}
    </FieldShell>
  );
}
