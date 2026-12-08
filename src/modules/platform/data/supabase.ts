import { notWired } from "@/lib/not-wired";
import type { PlatformData } from "./contract";

// Non branchée au MVP-E6 : les mêmes fonctions que `mock.ts`, avec la même signature (E7).
export const supabasePlatform: PlatformData = {
  getSession: () => notWired("platform.getSession"),
  getContext: () => notWired("platform.getContext"),
  listMembers: () => notWired("platform.listMembers"),
  listAssignableAgents: () => notWired("platform.listAssignableAgents"),
  getMember: () => notWired("platform.getMember"),
  getOnboarding: () => notWired("platform.getOnboarding"),
  getSettings: () => notWired("platform.getSettings"),
  getProfile: () => notWired("platform.getProfile"),
};
