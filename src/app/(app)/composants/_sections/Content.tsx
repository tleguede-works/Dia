import { ButtonLink } from "@/components/dia/Button";
import { ChecklistCard } from "@/components/dia/ChecklistCard";
import { ContactActions } from "@/components/dia/ContactActions";
import { DataTable } from "@/components/dia/DataTable";
import { DeadlineTag } from "@/components/dia/DeadlineTag";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { FeatureList } from "@/components/dia/FeatureList";
import { NotificationItem } from "@/components/dia/NotificationItem";
import { PhotoGallery } from "@/components/dia/PhotoGallery";
import { PropertyCard } from "@/components/dia/PropertyCard";
import { StatCard } from "@/components/dia/StatCard";
import { StatusPill } from "@/components/dia/StatusPill";
import { Timeline } from "@/components/dia/Timeline";
import { VisitSummary } from "@/components/dia/VisitSummary";
import { DEMO_AGENT, DEMO_PHONE, DEMO_PROPERTY, DEMO_ROWS, DEMO_WHATSAPP } from "../demo-data";
import { Label, Row, Section, Stack } from "./Section";

export function Content() {
  return (
    <>
      <Section id="biens" title="Biens et photos">
        <Stack>
          <Label>Carte de bien : vente, location, liste, étiquette, sans photo</Label>
          <div style={{ maxWidth: 360 }}>
            <PropertyCard
              {...DEMO_PROPERTY}
              price={85000000}
              beds={4}
              baths={2}
              area={220}
              tag="Mis en avant"
            />
          </div>
          <div style={{ maxWidth: 720 }}>
            <PropertyCard
              {...DEMO_PROPERTY}
              title="Appartement de 2 chambres"
              price={450000}
              per="month"
              beds={2}
              baths={1}
              layout="list"
            />
          </div>
          <Label>Galerie</Label>
          <div style={{ maxWidth: 720 }}>
            <PhotoGallery photos={[]} total={0} />
          </div>
          <Label>Contact : appel et WhatsApp</Label>
          <ContactActions phone={DEMO_PHONE} whatsapp={DEMO_WHATSAPP} message="Bonjour" />
          <Label>Équipements, détails</Label>
          <FeatureList
            items={[
              { label: "Garage", icon: "key" },
              { label: "Piscine", off: true },
              { label: "Jardin" },
            ]}
          />
          <DescriptionList
            items={[
              { label: "Agent", value: DEMO_AGENT },
              { label: "Référence", value: "DHA-0001" },
              { label: "Note" },
            ]}
          />
        </Stack>
      </Section>
      <Section id="tableaux" title="Tableaux, compteurs, historique">
        <Stack>
          <DataTable
            caption="Liste des biens"
            photo
            rows={DEMO_ROWS}
            rowHref={(row) => `#bien-${row.id}`}
            columns={[
              { key: "title", label: "Bien" },
              { key: "district", label: "Quartier" },
              { key: "price", label: "Prix", align: "right", num: true },
              {
                key: "status",
                label: "Statut",
                render: (row) => <StatusPill>{row.status}</StatusPill>,
              },
            ]}
          />
          <Row>
            <StatCard
              label="Demandes à traiter"
              value={7}
              hint="Depuis hier"
              icon="message"
              tone="attention"
              href="#demandes"
            />
            <StatCard label="Biens publiés" value={12} icon="building" tone="info" />
            <StatCard label="Visites à venir" loading />
          </Row>
          <Row>
            <DeadlineTag days={-3} />
            <DeadlineTag days={0} />
            <DeadlineTag days={2} />
            <DeadlineTag days={10} />
          </Row>
          <Timeline
            items={[
              {
                title: "Visite confirmée",
                time: "14 h 30",
                by: DEMO_AGENT,
                tone: "positive",
                icon: "check",
              },
              { title: "Demande reçue", time: "09 h 05", icon: "message" },
            ]}
          />
          <ul style={{ margin: 0, padding: 0 }}>
            <NotificationItem
              title="Nouvelle demande de visite"
              text="Villa à Adidogomé"
              time="14 h 30"
              unread
              icon="calendar"
            />
            <NotificationItem title="Bien à confirmer" time="Hier" />
          </ul>
          <ChecklistCard
            title="Premiers pas"
            items={[
              { id: "logo", label: "Ajouter le logo", done: true, href: "#logo" },
              {
                id: "bien",
                label: "Publier un premier bien",
                hint: "Trois photos au moins",
                href: "#bien",
              },
            ]}
          />
          <VisitSummary
            property={DEMO_PROPERTY.title}
            district={DEMO_PROPERTY.district}
            date="05/12/2026"
            time="14 h 30"
            agent={DEMO_AGENT}
            reference="DHA-0001"
            status="Confirmée"
            statusTone="positive"
            labels={{ date: "Date", time: "Heure", agent: "Agent", reference: "Réf." }}
            actions={
              <ButtonLink href="#visite" variant="secondary" size="sm">
                Voir la visite
              </ButtonLink>
            }
          />
        </Stack>
      </Section>
    </>
  );
}
