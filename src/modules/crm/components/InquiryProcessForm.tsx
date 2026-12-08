"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { processInquiryAction } from "../actions";
import { inquiryProcessSchema, NOTE_MAX, type InquiryProcessInput } from "../schemas";

export type InquiryProcessFormProps = {
  agencySlug: string;
  inquiryId: string;
  backHref: string;
};

const text = fr.bo.inquiries.process;
const ACTIONS = ["qualify", "refuse", "close"] as const;

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

/** B-22 : qualifier, refuser ou clore une demande (F.2). */
export function InquiryProcessForm({ agencySlug, inquiryId, backHref }: InquiryProcessFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, control, handleSubmit, setValue, setError, formState } =
    useForm<InquiryProcessInput>({
      resolver: zodResolver(inquiryProcessSchema, undefined, {
        raw: true,
      }) as unknown as Resolver<InquiryProcessInput>,
      defaultValues: { action: "qualify", reason: "" },
    });
  const action = useWatch({ control, name: "action" });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await processInquiryAction(agencySlug, inquiryId, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof InquiryProcessInput, { message });
        }
        return;
      }
      setFailure(
        result.error.kind === "conflict"
          ? text.terminal
          : result.error.kind === "forbidden"
            ? fr.bo.properties.actions.forbidden
            : fr.bo.common.failure,
      );
    });
  });

  return (
    <Form onSubmit={submit} noValidate aria-label={text.title}>
      {notice && (
        <Banner
          tone="positive"
          action={
            <ButtonLink href={backHref} variant="secondary">
              {fr.bo.common.back}
            </ButtonLink>
          }
        >
          {notice}
        </Banner>
      )}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <ReasonChooser
        legend={text.action}
        name="inquiry-process-action"
        defaultValue="qualify"
        onChange={(value) =>
          setValue("action", value as InquiryProcessInput["action"], { shouldValidate: true })
        }
        options={ACTIONS.map((value) => ({ value, label: text.actions[value] }))}
      />
      {action === "refuse" && (
        <TextField
          label={text.reason}
          hint={text.reasonHint}
          multiline
          rows={3}
          maxLength={NOTE_MAX}
          error={errors.reason?.message}
          {...register("reason")}
        />
      )}
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </Form>
  );
}
