import { describe, expect, it } from "vitest";
import {
  MEMBER_AGENT_A,
  MEMBER_MANAGER_A,
  MEMBER_SECRETARY_A,
  USER_AGENT,
  USER_MANAGER,
  USER_SECRETARY,
} from "@/lib/demo/seed";
import type { RoleKey } from "@/lib/permissions";
import { AGENCY_HABITAT } from "@/server/public/fixtures-catalog";
import type { Ctx } from "@/modules/platform";
import {
  canAssignVisit,
  canCancelVisit,
  canProcessInquiry,
  canReadInquiry,
  canReadVisit,
  canUpdateVisitStatus,
  isOpenInquiry,
  isTerminalVisit,
} from "./rules";

const ctx = (role: RoleKey): Ctx => ({
  agency: {
    id: AGENCY_HABITAT,
    name: "Demo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: { manager: USER_MANAGER, secretary: USER_SECRETARY, agent: USER_AGENT }[role],
  userName: "Démo",
  memberId: {
    manager: MEMBER_MANAGER_A,
    secretary: MEMBER_SECRETARY_A,
    agent: MEMBER_AGENT_A,
  }[role],
  role,
});

describe("états de F.2 et F.3", () => {
  it("considère « new » et « qualified » comme une demande ouverte", () => {
    expect(isOpenInquiry({ status: "new" })).toBe(true);
    expect(isOpenInquiry({ status: "qualified" })).toBe(true);
    expect(isOpenInquiry({ status: "converted" })).toBe(false);
    expect(isOpenInquiry({ status: "refused" })).toBe(false);
    expect(isOpenInquiry({ status: "closed" })).toBe(false);
  });

  it("considère done, no_show, cancelled et expired comme une visite terminale", () => {
    expect(isTerminalVisit({ status: "done" })).toBe(true);
    expect(isTerminalVisit({ status: "no_show" })).toBe(true);
    expect(isTerminalVisit({ status: "cancelled" })).toBe(true);
    expect(isTerminalVisit({ status: "expired" })).toBe(true);
    expect(isTerminalVisit({ status: "assigned" })).toBe(false);
    expect(isTerminalVisit({ status: "to_reassign" })).toBe(false);
  });
});

describe("portée « siennes » des demandes (G.3)", () => {
  it("donne toutes les demandes au gestionnaire et au secrétariat", () => {
    for (const role of ["manager", "secretary"] as const) {
      expect(canReadInquiry(ctx(role), { propertyAgentId: MEMBER_AGENT_A })).toBe(true);
      expect(canReadInquiry(ctx(role), { propertyAgentId: null })).toBe(true);
    }
  });

  it("limite l'agent aux demandes des biens dont il est l'agent", () => {
    expect(canReadInquiry(ctx("agent"), { propertyAgentId: MEMBER_AGENT_A })).toBe(true);
    expect(canReadInquiry(ctx("agent"), { propertyAgentId: MEMBER_MANAGER_A })).toBe(false);
    expect(canReadInquiry(ctx("agent"), { propertyAgentId: null })).toBe(false);
  });

  it("ne traite qu'une demande ouverte et dans sa portée", () => {
    expect(
      canProcessInquiry(ctx("agent"), { propertyAgentId: MEMBER_AGENT_A, status: "new" }),
    ).toBe(true);
    expect(
      canProcessInquiry(ctx("agent"), { propertyAgentId: MEMBER_MANAGER_A, status: "new" }),
    ).toBe(false);
    expect(
      canProcessInquiry(ctx("manager"), { propertyAgentId: MEMBER_AGENT_A, status: "converted" }),
    ).toBe(false);
  });
});

describe("portée « siennes » des visites (G.3)", () => {
  it("donne toutes les visites au gestionnaire et au secrétariat", () => {
    for (const role of ["manager", "secretary"] as const) {
      expect(canReadVisit(ctx(role), { agentId: MEMBER_AGENT_A })).toBe(true);
      expect(canAssignVisit(ctx(role), { status: "assigned" })).toBe(true);
      expect(canCancelVisit(ctx(role), { status: "assigned" })).toBe(true);
    }
  });

  it("limite l'agent à la visite qui lui est affectée", () => {
    expect(canReadVisit(ctx("agent"), { agentId: MEMBER_AGENT_A })).toBe(true);
    expect(canReadVisit(ctx("agent"), { agentId: MEMBER_MANAGER_A })).toBe(false);
    expect(canReadVisit(ctx("agent"), { agentId: null })).toBe(false);
  });

  it("réserve affectation, annulation et statut aux rôles autorisés", () => {
    expect(canAssignVisit(ctx("agent"), { status: "assigned" })).toBe(false);
    expect(canCancelVisit(ctx("agent"), { status: "assigned" })).toBe(false);
    expect(
      canUpdateVisitStatus(ctx("agent"), { status: "assigned", agentId: MEMBER_AGENT_A }),
    ).toBe(true);
    expect(
      canUpdateVisitStatus(ctx("agent"), { status: "assigned", agentId: MEMBER_MANAGER_A }),
    ).toBe(false);
  });

  it("ne modifie, n'annule ni ne renseigne une visite terminale", () => {
    for (const status of ["done", "no_show", "cancelled", "expired"] as const) {
      expect(canAssignVisit(ctx("manager"), { status })).toBe(false);
      expect(canCancelVisit(ctx("manager"), { status })).toBe(false);
      expect(canUpdateVisitStatus(ctx("manager"), { status, agentId: MEMBER_AGENT_A })).toBe(false);
    }
  });

  it("ne renseigne le statut que d'une visite affectée", () => {
    expect(
      canUpdateVisitStatus(ctx("secretary"), { status: "to_reassign", agentId: MEMBER_AGENT_A }),
    ).toBe(false);
  });
});
