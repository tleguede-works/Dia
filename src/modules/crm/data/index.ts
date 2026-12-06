import "server-only";
import type { CrmData } from "./contract";
import { mockCrm } from "./mock";
import { supabaseCrm } from "./supabase";

// Choisit l'implémentation selon DIA_DATA_SOURCE (ADR-21), lu ici seulement.
export const dataSource = process.env.DIA_DATA_SOURCE === "supabase" ? "supabase" : "mock";
export const crmData: CrmData = dataSource === "supabase" ? supabaseCrm : mockCrm;
