import "server-only";
import type { NotificationsData } from "./contract";
import { mockNotifications } from "./mock";
import { supabaseNotifications } from "./supabase";

// Choisit l'implémentation selon DIA_DATA_SOURCE (ADR-21), lu ici seulement.
export const dataSource = process.env.DIA_DATA_SOURCE === "supabase" ? "supabase" : "mock";
export const notificationsData: NotificationsData =
  dataSource === "supabase" ? supabaseNotifications : mockNotifications;
