import type { Ctx } from "@/modules/platform";
import type { NotificationView } from "../types";

export type NotificationsData = {
  list(ctx: Ctx): Promise<NotificationView[]>;
  unreadCount(ctx: Ctx): Promise<number>;
};
