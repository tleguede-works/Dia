import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { NotificationItem } from "@/components/dia/NotificationItem";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { notificationsData } from "@/modules/notifications";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.notifications.title };

const ROUTES = { inquiry: "demandes", visit: "visites", property: "biens" } as const;

// B-09 : centre de notifications, cloche de l'en-tête (NOT-01, NOT-02).
export default screen(async function NotificationsPage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const items = await notificationsData.list(ctx);
  const text = fr.bo.notifications;
  return (
    <Stack>
      <PageHeader title={text.title} />
      {items.length === 0 ? (
        <EmptyState title={text.empty.title} text={text.empty.text} />
      ) : (
        <div role="list" style={{ display: "grid" }}>
          {items.map((item) => (
            <div role="listitem" key={item.id}>
              <NotificationItem
                icon={
                  item.type.startsWith("visit")
                    ? "calendar"
                    : item.type.startsWith("property")
                      ? "clock"
                      : "message"
                }
                title={item.title}
                text={item.text}
                time={`${formatDate(item.at)} · ${formatTime(item.at)}`}
                unread={item.unread}
                action={
                  item.target ? (
                    <ButtonLink
                      size="sm"
                      variant="secondary"
                      href={`/${ctx.agency.slug}/${ROUTES[item.target.kind]}/${item.target.id}`}
                    >
                      {text.open}
                    </ButtonLink>
                  ) : undefined
                }
              />
            </div>
          ))}
        </div>
      )}
    </Stack>
  );
});
