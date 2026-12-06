"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink, type ButtonSize } from "./Button";

export type ContactActionsProps = {
  /** Numéros au format E.164 (`+22890000000`). */
  phone?: string;
  whatsapp?: string;
  size?: ButtonSize;
  /** Message prérempli de la conversation (texte de src/i18n/fr.ts). */
  message?: string;
};

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

/** Appel direct et WhatsApp, toujours en texte : visibles hors ligne, sans logo de tiers. */
export function ContactActions({ phone, whatsapp, size = "md", message }: ContactActionsProps) {
  if (!phone && !whatsapp) return null;
  return (
    <Root>
      {whatsapp && (
        <ButtonLink
          variant="primary"
          size={size}
          icon="message"
          href={whatsappUrl(whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {fr.contact.whatsapp}
        </ButtonLink>
      )}
      {phone && (
        <ButtonLink variant="secondary" size={size} icon="phone" href={`tel:${phone}`}>
          {fr.contact.call}
        </ButtonLink>
      )}
    </Root>
  );
}
