import { useId, type SelectHTMLAttributes } from "react";
import { Control, FieldShell } from "./FieldShell";
import { describedBy } from "./field-ids";
import { Icon } from "./Icon";

export type SelectOption = string | { value: string; label: string };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: readonly SelectOption[];
  hint?: string;
  error?: string;
};

/** Liste native : clavier, lecteur d'écran et sélecteur du système sur mobile sans code de plus. */
export function Select({ label, options, hint, error, id, ...rest }: SelectProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error}>
      <Control data-error={Boolean(error)}>
        <select
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, Boolean(error || hint))}
          {...rest}
        >
          {options.map((option) => {
            const { value, label: text } =
              typeof option === "string" ? { value: option, label: option } : option;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <Icon name="chevron-down" size={18} />
      </Control>
    </FieldShell>
  );
}
