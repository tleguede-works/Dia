import Link from "next/link";
import { Avatar } from "@/components/dia/Avatar";
import { fr } from "@/i18n/fr";
import type { Session } from "@/modules/platform";
import { AgencyListRoot } from "./agency-list-root";

export type AgencyListProps = { memberships: Session["memberships"] };

export function AgencyList({ memberships }: AgencyListProps) {
  return (
    <AgencyListRoot>
      <h1>{fr.bo.auth.chooseAgency}</h1>
      <p>{fr.bo.auth.chooseAgencyText}</p>
      <ul>
        {memberships.map((m) => (
          <li key={m.agency.id}>
            <Link href={`/${m.agency.slug}`}>
              <Avatar name={m.agency.name} />
              <span>
                <strong>{m.agency.name}</strong>
                <small>{fr.bo.roles[m.role]}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </AgencyListRoot>
  );
}
