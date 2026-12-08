import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "./types";
import { DEFAULT_BRAND_COLOR } from "@/theme/brand";
import { resolveColors } from "@/theme/tokens";

const mocks = vi.hoisted(() => ({
  platformData: { getSession: vi.fn(), getContext: vi.fn() },
}));

vi.mock("server-only", () => ({}));
vi.mock("./data", () => ({ platformData: mocks.platformData }));

const { saveIdentityAction, saveLegalTextsAction, saveVisitSettingsAction } =
  await import("./settings-actions");

const text = fr.bo.settings;

const session: Session = {
  user: { id: "user-1", name: "Gestionnaire Démo", email: "gestionnaire@demo-dia.test" },
  memberships: [],
};

const context = (role: RoleKey): Ctx => ({
  agency: {
    id: "agency-1",
    name: "Agence Démo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: "user-1",
  userName: "Gestionnaire Démo",
  memberId: "member-1",
  role,
});

const identity = {
  name: "Demo Habitat",
  primaryColor: DEFAULT_BRAND_COLOR,
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  openingHours: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
});

describe("saveIdentityAction", () => {
  it("refuse un rôle sans settings.manage", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await saveIdentityAction("demo", identity)).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("refuse une couleur sous 4,5:1", async () => {
    expect(
      await saveIdentityAction("demo", {
        ...identity,
        primaryColor: resolveColors("light")["surface-100"],
      }),
    ).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { primaryColor: text.identity.errors.colorContrast },
      },
    });
  });

  it("accepte une identité valide", async () => {
    expect(await saveIdentityAction("demo", identity)).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("saveVisitSettingsAction", () => {
  it("refuse des frais invalides", async () => {
    expect(
      await saveVisitSettingsAction("demo", {
        mode: "on_request",
        fee: "12,5",
        responseDelay: "24",
        minPhotos: "3",
      }),
    ).toEqual({
      ok: false,
      error: { kind: "validation", fields: { fee: text.visits.errors.fee } },
    });
  });

  it("accepte des réglages valides", async () => {
    expect(
      await saveVisitSettingsAction("demo", {
        mode: "contact_only",
        fee: "0",
        responseDelay: "24",
        minPhotos: "3",
      }),
    ).toEqual({ ok: true, data: { saved: true } });
  });
});

describe("saveLegalTextsAction", () => {
  it("accepte des textes vides (défaut plateforme)", async () => {
    expect(
      await saveLegalTextsAction("demo", { legal_notice: "", privacy: "", terms: "" }),
    ).toEqual({ ok: true, data: { saved: true } });
  });

  it("refuse un texte trop long", async () => {
    expect(
      await saveLegalTextsAction("demo", {
        legal_notice: "a".repeat(20_001),
        privacy: "",
        terms: "",
      }),
    ).toEqual({
      ok: false,
      error: { kind: "validation", fields: { legal_notice: text.legal.errors.body } },
    });
  });
});
