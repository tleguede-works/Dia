import "server-only";
import type { CatalogData } from "./contract";
import { mockCatalog } from "./mock";
import { supabaseCatalog } from "./supabase";

// Choisit l'implémentation selon DIA_DATA_SOURCE (ADR-21), lu ici seulement.
export const dataSource = process.env.DIA_DATA_SOURCE === "supabase" ? "supabase" : "mock";
export const catalogData: CatalogData = dataSource === "supabase" ? supabaseCatalog : mockCatalog;
