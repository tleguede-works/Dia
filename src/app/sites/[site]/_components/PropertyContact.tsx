"use client";

import { ContactActions, type ContactActionsProps } from "@/components/dia/ContactActions";

export type PropertyContactProps = Omit<ContactActionsProps, "onWhatsAppClick"> & {
  reference: string;
};

/** Actions de contact de la fiche P-03 : le clic WhatsApp est compté sans bloquer l'ouverture (PUB-09). */
export function PropertyContact({ reference, ...props }: PropertyContactProps) {
  const handleWhatsAppClick = () => {
    const body = JSON.stringify({ reference, kind: "whatsapp_click" });
    try {
      if (!navigator.sendBeacon) return;
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } catch {
      // Compteur : l'ouverture du lien WhatsApp ne dépend jamais de son succès.
    }
  };
  return <ContactActions {...props} onWhatsAppClick={handleWhatsAppClick} />;
}
