export type PropertyFormDefaults = {
  title: string;
  transaction: "rent" | "sale";
  typeId: string;
  neighborhoodId: string;
  price: string;
  period: "month" | "year" | "once";
  description: string;
  advanceMonths: string;
  depositMonths: string;
  featureIds: string[];
  landmark: string;
  address: string;
  accessNotes: string;
};

export type PropertyFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  propertyId?: string;
  defaults: PropertyFormDefaults;
  types: readonly { value: string; label: string }[];
  neighborhoods: readonly { value: string; label: string }[];
  features: readonly { value: string; label: string }[];
  minPhotos: number;
  canPublish: boolean;
  /** B-13 : un bien publié ou réservé garde au moins `minPhotos` photos (H.4). */
  requireMinPhotos?: boolean;
  /** Photos déjà enregistrées sur le bien (B-13) ; la démonstration ne les recharge pas. */
  initialPhotoCount?: number;
  listHref: string;
  /** Destination du retour à la première étape ; la liste par défaut. */
  backHref?: string;
  backLabel?: string;
};
