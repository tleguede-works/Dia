"use client";

import { useState, useTransition } from "react";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { Sheet } from "@/components/dia/Sheet";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { archivePropertyAction, publishPropertyAction } from "../actions";

export type PropertyActionsProps = {
  agencySlug: string;
  propertyId: string;
  canPublish: boolean;
  canArchive: boolean;
  canFeature: boolean;
  canConfirm: boolean;
  canEdit: boolean;
  isDraft: boolean;
  isArchived: boolean;
  missing: readonly string[];
  editHref: string;
  featureHref: string;
  confirmHref: string;
};

const text = fr.bo.properties;
const ARCHIVE_REASONS = ["rented", "sold", "unavailable", "other"] as const;

// Colonne de boutons pleine largeur dans le panneau latéral : l'action principale d'abord.
const Row = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  "& > *": { width: "100%" },
}));
const Missing = styled("ul")(({ theme }) => ({
  ...theme.typography.bodySm,
  margin: 0,
  paddingLeft: theme.spacing(5),
  color: v("ink"),
}));

/** Actions de B-11 : publier, archiver, mettre en avant, confirmer, modifier (G.2). */
export function PropertyActions({
  agencySlug,
  propertyId,
  canPublish,
  canArchive,
  canFeature,
  canConfirm,
  canEdit,
  isDraft,
  isArchived,
  missing,
  editHref,
  featureHref,
  confirmHref,
}: PropertyActionsProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [reason, setReason] = useState<string>("unavailable");

  const run = (action: () => Promise<void>) => {
    setNotice(null);
    setFailure(null);
    startTransition(action);
  };

  const publish = () =>
    run(async () => {
      const result = await publishPropertyAction(agencySlug, propertyId);
      if (result.ok) return setNotice(`${text.form.publish} · ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        return setFailure(Object.values(result.error.fields ?? {}).join(" "));
      }
      setFailure(result.error.kind === "forbidden" ? text.actions.forbidden : fr.bo.common.failure);
    });

  const archive = () =>
    run(async () => {
      const result = await archivePropertyAction(agencySlug, propertyId, { reason });
      if (result.ok) {
        setArchiveOpen(false);
        return setNotice(`${text.archive.done} ${fr.bo.common.notConnected}`);
      }
      setFailure(result.error.kind === "forbidden" ? text.actions.forbidden : fr.bo.common.failure);
    });

  return (
    <>
      {notice && <Banner tone="positive">{notice}</Banner>}
      {failure && <Banner tone="negative">{failure}</Banner>}
      {missing.length > 0 && (
        <Banner tone="attention" title={text.detail.missing}>
          <Missing>
            {missing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </Missing>
        </Banner>
      )}
      <Row>
        {canPublish && (isDraft || isArchived) && (
          <Button icon="upload" loading={pending} disabled={missing.length > 0} onClick={publish}>
            {text.detail.publish}
          </Button>
        )}
        {canEdit && (
          <ButtonLink href={editHref} variant="secondary" icon="edit">
            {text.detail.edit}
          </ButtonLink>
        )}
        {canFeature && (
          <ButtonLink href={featureHref} variant="secondary" icon="heart">
            {text.detail.feature}
          </ButtonLink>
        )}
        {canConfirm && (
          <ButtonLink href={confirmHref} variant="secondary" icon="check">
            {text.detail.confirm}
          </ButtonLink>
        )}
        {canArchive && !isArchived && (
          <Button variant="danger" icon="trash" onClick={() => setArchiveOpen(true)}>
            {text.detail.archive}
          </Button>
        )}
      </Row>
      <Sheet
        open={archiveOpen}
        variant="modal"
        title={text.archive.title}
        onClose={() => setArchiveOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setArchiveOpen(false)}>
              {fr.bo.common.cancel}
            </Button>
            <Button variant="danger" loading={pending} onClick={archive}>
              {text.archive.submit}
            </Button>
          </>
        }
      >
        <p>{text.archive.text}</p>
        <ReasonChooser
          legend={text.archive.reason}
          name="archive-reason"
          defaultValue={reason}
          onChange={setReason}
          options={ARCHIVE_REASONS.map((value) => ({
            value,
            label: text.archive.reasons[value],
          }))}
        />
      </Sheet>
    </>
  );
}
