"use client";

import Image from "next/image";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type AvatarProps = { name: string; src?: string; size?: number; status?: "online" };

export const DEFAULT_AVATAR_SIZE = 40;
// Paires fond/texte de la teinte selon le nom, jamais selon le rôle (design/components/Avatar).
const TINTS = [
  ["brand-tint", "brand"],
  ["attention-tint", "attention"],
  ["positive-tint", "positive"],
  ["negative-tint", "negative"],
] as const;

/** Deux initiales au plus : « Kossi Amegah » donne « KA », « Ama » donne « A ». */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return (first + last).toLocaleUpperCase("fr");
}

export function tintIndex(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) % 997;
  return hash % TINTS.length;
}

const Root = styled("span")(({ theme }) => ({
  ...theme.typography.label,
  position: "relative",
  display: "inline-grid",
  placeItems: "center",
  flex: "none",
  borderRadius: "50%",
  letterSpacing: "0.02em",
  "& img": { width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" },
}));

const Dot = styled("span")({
  position: "absolute",
  right: -1,
  bottom: -1,
  width: 12,
  height: 12,
  borderRadius: "50%",
  border: `2px solid ${v("surface-raised")}`,
  background: v("positive"),
});

export function Avatar({ name, src, size = DEFAULT_AVATAR_SIZE, status }: AvatarProps) {
  const [bg, fg] = TINTS[tintIndex(name)];
  return (
    <Root
      role="img"
      aria-label={name}
      style={{ width: size, height: size, background: v(bg), color: v(fg), fontSize: size * 0.4 }}
    >
      {src ? (
        <Image src={src} alt="" width={size} height={size} unoptimized />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
      {status === "online" && <Dot />}
    </Root>
  );
}
