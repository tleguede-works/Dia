import "server-only";
import type { PlatformData } from "./contract";
import { mockPlatform } from "./mock";
import { supabasePlatform } from "./supabase";

// Choisit l'implémentation selon DIA_DATA_SOURCE (ADR-21), lu ici seulement.
export const dataSource = process.env.DIA_DATA_SOURCE === "supabase" ? "supabase" : "mock";
export const platformData: PlatformData =
  dataSource === "supabase" ? supabasePlatform : mockPlatform;
