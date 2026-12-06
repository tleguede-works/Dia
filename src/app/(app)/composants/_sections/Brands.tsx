import { BrandThemeProvider } from "@/components/dia/BrandThemeProvider";
import { Button } from "@/components/dia/Button";
import { Chip } from "@/components/dia/Chip";
import { PropertyCard } from "@/components/dia/PropertyCard";
import { StatusPill } from "@/components/dia/StatusPill";
import { TextField } from "@/components/dia/TextField";
import { DEMO_BRANDS, DEMO_PROPERTY } from "../demo-data";
import { Row, Section, Stack } from "./Section";

/** La marque de chaque agence de démonstration : seuls brand, brand-hover, brand-tint, on-brand et focus changent. */
export function Brands() {
  return (
    <Section id="marques" title="Marque des agences de démonstration">
      <Stack>
        {DEMO_BRANDS.map((brand) => (
          <BrandThemeProvider key={brand.id} primaryColor={brand.color}>
            <Stack data-brand={brand.id}>
              <strong>{brand.name}</strong>
              <Row>
                <Button>Demander une visite</Button>
                <Button variant="ghost">Voir les biens</Button>
                <Chip selected>Maison</Chip>
                <StatusPill tone="info">Mis en avant</StatusPill>
              </Row>
              <TextField label="Votre nom" />
              <div style={{ maxWidth: 360 }}>
                <PropertyCard {...DEMO_PROPERTY} price={85000000} beds={4} />
              </div>
            </Stack>
          </BrandThemeProvider>
        ))}
      </Stack>
    </Section>
  );
}
