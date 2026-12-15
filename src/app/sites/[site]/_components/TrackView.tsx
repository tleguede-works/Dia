"use client";

import { useEffect } from "react";

export type TrackViewProps = { reference: string };

/** Vue comptée après le rendu, sans cookie ; un échec reste silencieux côté visiteur (TRA-07). */
export function TrackView({ reference }: TrackViewProps) {
  useEffect(() => {
    void fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reference, kind: "view" }),
    }).catch(() => undefined);
  }, [reference]);
  return null;
}
