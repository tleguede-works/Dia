"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import type { PropertyInput } from "../schemas";

export type PropertyPriceFieldsProps = {
  register: UseFormRegister<PropertyInput>;
  errors: FieldErrors<PropertyInput>;
};

const text = fr.bo.properties.form;

const Fields = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  gridTemplateColumns: "1fr",
  "@media (min-width: 720px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  "& > .full": { gridColumn: "1 / -1" },
}));

/** B-12, B-13 : prix et conditions d'entrée. */
export function PropertyPriceFields({ register, errors }: PropertyPriceFieldsProps) {
  return (
    <Fields>
      <TextField
        label={text.price}
        hint={text.priceHint}
        inputMode="numeric"
        suffix={text.currency}
        error={errors.price?.message}
        {...register("price")}
      />
      <Select
        label={text.period}
        options={[
          { value: "month", label: text.periods.month },
          { value: "year", label: text.periods.year },
          { value: "once", label: text.periods.once },
        ]}
        error={errors.period?.message}
        {...register("period")}
      />
      <TextField
        label={text.description}
        multiline
        rows={5}
        maxLength={5000}
        error={errors.description?.message}
        {...register("description")}
      />
      <TextField
        label={text.advance}
        inputMode="numeric"
        error={errors.advanceMonths?.message}
        {...register("advanceMonths")}
      />
      <TextField
        label={text.deposit}
        inputMode="numeric"
        error={errors.depositMonths?.message}
        {...register("depositMonths")}
      />
    </Fields>
  );
}
