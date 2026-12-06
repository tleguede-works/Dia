import { notWired } from "@/lib/not-wired";
import type { NotificationsData } from "./contract";

// Non branchée au MVP-E6 : les mêmes fonctions que `mock.ts`, avec la même signature (E7).
export const supabaseNotifications: NotificationsData = {
  list: () => notWired("notifications.list"),
  unreadCount: () => notWired("notifications.unreadCount"),
};
