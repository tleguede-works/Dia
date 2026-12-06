export type NotificationView = {
  id: string;
  type: string;
  title: string;
  text: string;
  at: string;
  unread: boolean;
  /** Écran concerné (B-21, B-25, B-15…), relatif à l'agence. */
  target: { kind: "inquiry" | "visit" | "property"; id: string } | null;
};
