"use client";

import { useId, useState, type FormEvent } from "react";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Control } from "./FieldShell";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

export type SearchFieldProps = {
  placeholder?: string;
  value?: string;
  label?: string;
  onChange?: (value: string) => void;
  /** Appelé à la validation par Entrée : pas de filtre à chaque frappe sur de grosses listes. */
  onSearch?: (value: string) => void;
};

export function SearchField({
  placeholder,
  value,
  label = fr.field.searchLabel,
  onChange,
  onSearch,
}: SearchFieldProps) {
  const id = useId();
  const [inner, setInner] = useState("");
  const current = value ?? inner;
  const update = (next: string) => {
    setInner(next);
    onChange?.(next);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch?.(current);
  };
  return (
    <form role="search" onSubmit={submit}>
      <Control style={{ borderRadius: v("radius-pill"), maxWidth: 420 }}>
        <Icon name="search" size={18} />
        <input
          id={id}
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={current}
          onChange={(event) => update(event.target.value)}
        />
        {current && <IconButton icon="x" label={fr.field.searchClear} onClick={() => update("")} />}
      </Control>
    </form>
  );
}
