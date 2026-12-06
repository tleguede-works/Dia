import "server-only";
import type { PublicSource } from "./contract";
import { mockSource } from "./mock";
import { supabaseSource } from "./supabase";

// DIA_DATA_SOURCE n'est lu qu'ici (data-and-state.md §The Mandatory Access Shape) : passer de
// `mock` à `supabase` ne change aucun écran.
export const publicApi: PublicSource =
  process.env.DIA_DATA_SOURCE === "supabase" ? supabaseSource : mockSource;
