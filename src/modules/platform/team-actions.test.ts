import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "./types";

const mocks = vi.hoisted(() => ({
  platformData: {
    getSession: vi.fn(),
    getContext: vi.fn(),
    listMembers: vi.fn(),
    getMember: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("./data", () => ({ platformData: mocks.platformData }));

const {
  inviteMemberAction,
  resendInvitationAction,
  setMemberActiveAction,
  updateMemberRoleAction,
} = await import("./team-actions");

const text = fr.bo.team;

const session: Session = {
  user: { id: "user-1", name: "Gestionnaire Démo", email: "gestionnaire@demo-dia.test" },
  memberships: [],
};

const context = (role: RoleKey, memberId = "member-self"): Ctx => ({
  agency: {
    id: "agency-1",
    name: "Agence Démo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: "user-1",
  userName: "Gestionnaire Démo",
  memberId,
  role,
});

const member = (overrides: Record<string, unknown> = {}) => ({
  id: "member-1",
  name: "Agent Démo",
  email: "agent@demo-dia.test",
  role: "agent",
  isActive: true,
  pendingInvitation: false,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.platformData.listMembers.mockResolvedValue([member()]);
  mocks.platformData.getMember.mockResolvedValue(member());
});

describe("inviteMemberAction", () => {
  it("refuse un rôle sans team.manage", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await inviteMemberAction("demo", { email: "new@demo-dia.test", role: "agent" })).toEqual(
      {
        ok: false,
        error: { kind: "forbidden" },
      },
    );
  });

  it("refuse une adresse déjà connue", async () => {
    expect(
      await inviteMemberAction("demo", { email: "agent@demo-dia.test", role: "agent" }),
    ).toEqual({
      ok: false,
      error: { kind: "validation", fields: { email: text.invite.duplicate } },
    });
  });

  it("accepte une nouvelle invitation", async () => {
    expect(await inviteMemberAction("demo", { email: "new@demo-dia.test", role: "agent" })).toEqual(
      {
        ok: true,
        data: { saved: true },
      },
    );
  });
});

describe("updateMemberRoleAction", () => {
  it("refuse une invitation en attente", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ pendingInvitation: true }));
    expect(await updateMemberRoleAction("demo", "member-1", { role: "secretary" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("renvoie notFound pour un membre inconnu", async () => {
    mocks.platformData.getMember.mockResolvedValue(null);
    expect(await updateMemberRoleAction("demo", "x", { role: "secretary" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("refuse de retirer le rôle du dernier gestionnaire actif", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ role: "manager" }));
    mocks.platformData.listMembers.mockResolvedValue([member({ role: "manager" })]);
    expect(await updateMemberRoleAction("demo", "member-1", { role: "agent" })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { role: text.member.lastManagerRole } },
    });
  });

  it("change le rôle d'un membre actif", async () => {
    expect(await updateMemberRoleAction("demo", "member-1", { role: "secretary" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("setMemberActiveAction", () => {
  it("refuse de se désactiver soi-même", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ id: "member-self" }));
    expect(await setMemberActiveAction("demo", "member-self", { active: false })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { active: text.member.self } },
    });
  });

  it("refuse de désactiver le dernier gestionnaire actif", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ role: "manager" }));
    mocks.platformData.listMembers.mockResolvedValue([member({ role: "manager" })]);
    expect(await setMemberActiveAction("demo", "member-1", { active: false })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { active: text.member.lastManager } },
    });
  });

  it("désactive un membre quand un autre gestionnaire reste actif", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ role: "manager" }));
    mocks.platformData.listMembers.mockResolvedValue([
      member({ role: "manager" }),
      member({ id: "member-2", role: "manager" }),
    ]);
    expect(await setMemberActiveAction("demo", "member-1", { active: false })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("réactive un membre inactif", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ isActive: false }));
    expect(await setMemberActiveAction("demo", "member-1", { active: true })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("resendInvitationAction", () => {
  it("refuse un membre déjà actif", async () => {
    expect(await resendInvitationAction("demo", "member-1")).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("renvoie l'invitation en attente", async () => {
    mocks.platformData.getMember.mockResolvedValue(member({ pendingInvitation: true }));
    expect(await resendInvitationAction("demo", "invitation-1")).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});
