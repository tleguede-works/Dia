import type { Database } from "./supabase/types";

// Statuts d'un bien : valeurs dérivées des types générés, jamais une chaîne répétée
// (coding-standards.md §Magic Values). Le site public ne reçoit que ces deux-là (F.1).
type PropertyStatus = Database["public"]["Enums"]["property_status"];

export const PROPERTY_STATUS = {
  draft: "draft",
  published: "published",
  reserved: "reserved",
  rented: "rented",
  sold: "sold",
  archived: "archived",
} as const satisfies Record<string, PropertyStatus>;
