import { getSeed } from "@/lib/demo/seed";
import type { NotificationView } from "../types";
import type { NotificationsData } from "./contract";

const TARGET_KEYS = { inquiry_id: "inquiry", visit_id: "visit", property_id: "property" } as const;

export const mockNotifications: NotificationsData = {
  async list(ctx) {
    return getSeed()
      .notifications.filter(
        (n) =>
          n.agency_id === ctx.agency.id &&
          n.recipient_user_id === ctx.userId &&
          n.channel === "in_app",
      )
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map((n): NotificationView => {
        const payload = n.payload as Record<string, string>;
        const key = (Object.keys(TARGET_KEYS) as (keyof typeof TARGET_KEYS)[]).find(
          (k) => payload[k],
        );
        return {
          id: n.id,
          type: n.event_type,
          title: payload.title ?? "",
          text: payload.text ?? "",
          at: n.created_at,
          unread: n.read_at === null,
          target: key ? { kind: TARGET_KEYS[key], id: payload[key]! } : null,
        };
      });
  },
  async unreadCount(ctx) {
    return (await mockNotifications.list(ctx)).filter((n) => n.unread).length;
  },
};
