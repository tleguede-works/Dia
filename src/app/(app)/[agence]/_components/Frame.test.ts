import { describe, expect, it } from "vitest";
import type { NavItem } from "@/components/dia/NavList";
import { activeOf } from "./Frame";

const HOME = "/demo-habitat";
const items: NavItem[] = [
  { id: "home", label: "Accueil", href: HOME, icon: "home" },
  { id: "properties", label: "Biens", href: `${HOME}/biens`, icon: "building" },
];

describe("activeOf", () => {
  it("active l'accueil sur sa propre adresse", () => {
    expect(activeOf(items, HOME, HOME)).toBe("home");
  });
  it("active la rubrique d'une sous-page", () => {
    expect(activeOf(items, `${HOME}/biens/DHA-0002`, HOME)).toBe("properties");
  });
  it("n'active rien sur une page sans entrée de navigation", () => {
    expect(activeOf(items, `${HOME}/reglages`, HOME)).toBeUndefined();
  });
});
