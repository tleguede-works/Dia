import { formatPhone } from "@/lib/format/phone";
import type { Agency } from "@/server/public";

export type AgencyContactProps = { agency: Agency };

/** Coordonnées de l'agence (PUB-11) : numéro appelable, adresse, horaires. */
export function AgencyContact({ agency }: AgencyContactProps) {
  return (
    <address style={{ fontStyle: "normal" }}>
      <a href={`tel:${agency.phone_e164}`}>{formatPhone(agency.phone_e164)}</a>
      {agency.address && <div>{agency.address}</div>}
      {agency.opening_hours && <div>{agency.opening_hours}</div>}
      {agency.email && <a href={`mailto:${agency.email}`}>{agency.email}</a>}
    </address>
  );
}
