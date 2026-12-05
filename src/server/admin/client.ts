import "server-only";
import { createClient } from "@supabase/supabase-js";

// Seul fichier autorisé à lire SUPABASE_SECRET_KEY (AGENTS.md, J.6).
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
  });
}
