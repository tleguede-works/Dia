import { useId, type InputHTMLAttributes } from "react";
import { Affix, Control, FieldShell } from "./FieldShell";
import { describedBy } from "./field-ids";

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  label: string;
  hint?: string;
  error?: string;
  prefix?: string;
  suffix?: string;
  multiline?: boolean;
  rows?: number;
};

const DEFAULT_ROWS = 4;

export function TextField({
  label,
  hint,
  error,
  prefix,
  suffix,
  multiline = false,
  rows = DEFAULT_ROWS,
  id,
  ...rest
}: TextFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const shared = {
    id: fieldId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(fieldId, Boolean(error || hint)),
  };
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error}>
      <Control data-error={Boolean(error)}>
        {prefix && <Affix>{prefix}</Affix>}
        {multiline ? (
          <textarea
            rows={rows}
            {...shared}
            {...(rest as unknown as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input {...shared} {...rest} />
        )}
        {suffix && <Affix>{suffix}</Affix>}
      </Control>
    </FieldShell>
  );
}
