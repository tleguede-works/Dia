import "server-only";

// Choisit l'implémentation selon DIA_DATA_SOURCE (ADR-21).
// Les fonctions d'accès sont ajoutées en E4 (T-27).
export const dataSource = process.env.DIA_DATA_SOURCE === "supabase" ? "supabase" : "mock";
